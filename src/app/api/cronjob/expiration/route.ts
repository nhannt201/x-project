import "server-only";
import { cronUserExpirationPlan } from "@/services/userServices";

export async function GET(request: Request) {
  try {
    // Lấy header Authorization từ request
    const authorizationHeader = request.headers.get("Authorization");

    if (!authorizationHeader) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Kiểm tra token trong Authorization (nếu cần thiết có thể kiểm tra thêm)
    const token = authorizationHeader.split(" ")[1]; // Giả sử sử dụng Bearer token

    if (!token || token !== process.env.CRONJOB_ACCEPT_KEY) {
      // Kiểm tra token
      return new Response("Unauthorized", { status: 401 });
    }

    // Nếu Authorization hợp lệ, tiếp tục thực hiện cron
    await cronUserExpirationPlan();

    return new Response("Success", { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
