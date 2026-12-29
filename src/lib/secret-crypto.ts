import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { serverEnv } from "@/lib/env.server";

const ENC_PREFIX = "enc:v1:";
const IV_LENGTH = 12; // 96-bit IV chuẩn cho AES-256-GCM

let warnedMissingEncryptionKey = false;

function getEncryptionKey(): Buffer {
  const configured = process.env.SECRETS_ENCRYPTION_KEY?.trim();
  if (configured) {
    return createHash("sha256").update(configured).digest();
  }

  if (process.env.NODE_ENV === "production" && !warnedMissingEncryptionKey) {
    warnedMissingEncryptionKey = true;
    console.warn(
      "[secret-crypto] Thiếu biến môi trường SECRETS_ENCRYPTION_KEY trên production; tạm dẫn xuất khóa từ secret phía server."
    );
  }

  return createHash("sha256")
    .update(`gocafe-secrets-aes256gcm-v1:${serverEnv.SUPABASE_SERVICE_ROLE_KEY}`)
    .digest();
}

/**
 * Mã hóa chuỗi bí mật (Telegram Bot Token, Webhook URL...) bằng AES-256-GCM trước khi lưu DB.
 * Chuỗi rỗng trả về null.
 */
export function encryptSecret(plain: string | null | undefined): string | null {
  const value = (plain ?? "").trim();
  if (!value) return null;
  if (value.startsWith(ENC_PREFIX)) return value;

  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

/**
 * Giải mã chuỗi bí mật đã mã hóa bằng AES-256-GCM.
 * Hỗ trợ đọc tương thích ngược dữ liệu plaintext cũ (0-downtime migration).
 */
export function decryptSecret(stored: string | null | undefined): string {
  const value = (stored ?? "").trim();
  if (!value) return "";
  if (!value.startsWith(ENC_PREFIX)) {
    return value;
  }

  const parts = value.slice(ENC_PREFIX.length).split(":");
  if (parts.length !== 3) return "";

  try {
    const iv = Buffer.from(parts[0], "base64");
    const tag = Buffer.from(parts[1], "base64");
    const ciphertext = Buffer.from(parts[2], "base64");
    const key = getEncryptionKey();

    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf8");
  } catch (err) {
    console.error("[secret-crypto] Không thể giải mã bí mật:", err);
    return "";
  }
}
