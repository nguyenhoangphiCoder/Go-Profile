export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number = 400,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Tài nguyên không tồn tại", details?: unknown) {
    super(message, "NOT_FOUND", 404, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Yêu cầu đăng nhập để tiếp tục", details?: unknown) {
    super(message, "UNAUTHORIZED", 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Bạn không có quyền thực hiện thao tác này", details?: unknown) {
    super(message, "FORBIDDEN", 403, details);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Dữ liệu không hợp lệ", details?: unknown) {
    super(message, "VALIDATION_ERROR", 422, details);
  }
}

/**
 * Chuẩn hóa lỗi PostgreSQL / PostgREST thành thông báo an toàn phía client,
 * tránh rò rỉ tên bảng, cột, constraint hoặc chi tiết nội bộ DB (CWE-209).
 */
export function toSafeDbErrorMessage(
  error: { code?: string; message?: string } | null | undefined,
  fallback: string
): string {
  const code = error?.code;
  if (code === "23505") return "Dữ liệu bị trùng lặp với bản ghi đã tồn tại.";
  if (code === "23503") return "Dữ liệu tham chiếu không tồn tại hoặc đang được sử dụng.";
  if (code === "23514") return "Dữ liệu không thỏa mãn điều kiện hợp lệ của hệ thống.";
  if (code === "42501") return "Bạn không có quyền thực hiện thao tác này.";
  if (code === "PGRST116") return "Không tìm thấy bản ghi yêu cầu.";
  return fallback;
}
