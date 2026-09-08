export type GuestMutationResult = { error?: string };

/** Only return application-owned messages; database details stay off the client. */
export function guestDatabaseError(error: unknown): string {
  const data = error && typeof error === 'object' ? error as Record<string, unknown> : {};
  const code = typeof data.code === 'string' ? data.code : '';
  const message = typeof data.message === 'string' ? data.message : '';
  const details = typeof data.details === 'string' ? data.details : '';
  if (['SQLITE_FULL', 'ENOSPC'].includes(code) || /database or disk is full/i.test(message)) {
    return 'Ổ đĩa đã đầy. Hãy giải phóng dung lượng rồi lưu lại khách mời.';
  }
  if (['EACCES', 'SQLITE_READONLY', 'SQLITE_CANTOPEN'].includes(code) || /readonly database|unable to open database/i.test(message)) {
    return 'Không ghi được database local. Hãy kiểm tra đường dẫn và quyền ghi thư mục dữ liệu.';
  }
  if (['42703', 'PGRST204'].includes(code) && /addressing/i.test(message)) {
    return 'Chưa có cột xưng hô trong Supabase. Hãy chạy migration 20260907120000_add_guest_addressing.sql rồi lưu lại.';
  }
  if (/ENOTFOUND|EAI_AGAIN/.test(`${message} ${details}`)) {
    return 'Không tìm thấy địa chỉ Supabase. Hãy kiểm tra Project URL và trạng thái dự án trong Supabase Dashboard rồi thử lại.';
  }
  if (/Missing required environment variable/.test(message)) {
    return 'Thiếu cấu hình Supabase trên máy chủ. Hãy kiểm tra Project URL và service role key trong biến môi trường.';
  }
  if (['42501', 'PGRST301', 'PGRST302', 'PGRST303'].includes(code) || /Invalid API key/i.test(message)) {
    return 'Máy chủ không có quyền truy cập Supabase. Hãy kiểm tra service role key trong biến môi trường.';
  }
  if (/fetch failed|timeout|network/i.test(`${message} ${details}`)) {
    return 'Chưa kết nối được Supabase. Hãy kiểm tra mạng và trạng thái dự án rồi thử lại.';
  }
  return 'Không thể lưu thay đổi khách mời. Vui lòng thử lại.';
}
