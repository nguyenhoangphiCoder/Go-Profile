import { z } from "zod";

export const aiChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1, "Nội dung không được để trống").max(2000, "Tin nhắn tối đa 2000 ký tự"),
});

export const aiGuideRequestSchema = z.object({
  messages: z
    .array(aiChatMessageSchema)
    .min(1, "Cần ít nhất 1 tin nhắn")
    .max(16, "Lịch sử hội thoại tối đa 16 tin nhắn"),
  pathname: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default("/admin"),
});

export type AiChatMessage = z.infer<typeof aiChatMessageSchema>;
export type AiGuideRequest = z.infer<typeof aiGuideRequestSchema>;

export interface AiQuickLink {
  href: string;
  label: string;
}

export interface AiGuideResponse {
  reply: string;
  quickLinks: AiQuickLink[];
  configured: boolean;
  model?: string;
}
