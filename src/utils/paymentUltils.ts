export function generateTransactionCode(): string {
  const prefix = "UYU";
  const timestamp = Date.now().toString(36).toUpperCase(); // Thời gian hiện tại chuyển sang base36
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomStr = "";
  for (let i = 0; i < 4; i++) {
    // Thêm 4 ký tự ngẫu nhiên
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return (prefix + timestamp + randomStr).toUpperCase();
}
