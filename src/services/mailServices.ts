"use server";
import transporter from "@/lib/mail";
import { getEmailHTML } from "@/utils/emailUltils";
import dayjs from "dayjs";
import { PlanUpgradeResponse } from "@/types/user";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);
dayjs.locale("vi");
export async function sendEmail({
  to,
  subject,
  content,
}: {
  to: string;
  subject: string;
  content: string;
}) {
  try {
    // const info = await transporter.sendMail({
    //   to,
    //   subject,
    //   html: getEmailHTML({ subject, content }),
    //   from: `"UYU" ${process.env.DEFAULT_EMAIL}`, // From mặc định
    //   replyTo: process.env.DEFAULT_EMAIL, // Reply-to mặc định
    // });
    // console.log("Email đã được gửi:", info.messageId);
  } catch (error) {
    console.error("Lỗi khi gửi email:", error);
  }
}

export async function sendEmailExpiration(
  email: string,
  expiration_date: string,
  plan: PlanUpgradeResponse,
) {
  return new Promise(async (resolve) => {
    const isExactly7DaysAway =
      dayjs(expiration_date).diff(dayjs(), "day") === 7;

    const isExactly1DaysAway =
      dayjs(expiration_date).diff(dayjs(), "day") === 1;

    if (isExactly7DaysAway) {
      await sendEmail({
        to: email,
        subject: "Thông báo dịch dụ sắp hết hạn sau 7 ngày nữa - UYU",
        content: `<p>Chào bạn,</p>

<p>Chúng tôi xin thông báo rằng dịch vụ của bạn sẽ hết hạn sau <strong>7 ngày</strong> nữa. Để đảm bảo tiếp tục sử dụng dịch vụ mà không bị gián đoạn, vui lòng gia hạn trước khi hết hạn.</p>

<p>Thông tin chi tiết về dịch vụ:</p>
<ul>
    <li><strong>Tên gói dịch vụ:</strong> ${plan.name}</li>
    <li><strong>Ngày hết hạn:</strong> ${dayjs(expiration_date).format("DD/MM/YYYY")}</li>
    <li><strong>Số ngày còn lại:</strong> 7 ngày</li>
</ul>

<p>Để gia hạn dịch vụ, vui lòng nhấn vào liên kết dưới đây:</p>
<p>
    <a href="https://uyu.vn/upgrades">
        Gia hạn dịch vụ ngay
    </a>
</p>

<p>Trân trọng,</p>
<p>Đội ngũ hỗ trợ của chúng tôi</p>
`,
      });

      console.log("Đã gửi email thông báo đến người dùng còn 7 ngày hết hạn!");
    } else if (isExactly1DaysAway) {
      await sendEmail({
        to: email,
        subject: "Thông báo dịch dụ sắp hết hạn sau 1 ngày nữa - UYU",
        content: `<p>Chào bạn,</p>

<p>Chúng tôi xin thông báo rằng dịch vụ của bạn sẽ hết hạn sau <strong>1 ngày</strong> nữa. Để đảm bảo tiếp tục sử dụng dịch vụ mà không bị gián đoạn, vui lòng gia hạn trước khi hết hạn.</p>

<p>Thông tin chi tiết về dịch vụ:</p>
<ul>
    <li><strong>Tên gói dịch vụ:</strong> ${plan.name}</li>
    <li><strong>Ngày hết hạn:</strong> ${dayjs(expiration_date).format("DD/MM/YYYY")}</li>
    <li><strong>Số ngày còn lại:</strong> 1 ngày</li>
</ul>

<p>Để gia hạn dịch vụ, vui lòng nhấn vào liên kết dưới đây:</p>
<p>
    <a href="https://uyu.vn/upgrades">
        Gia hạn dịch vụ ngay
    </a>
</p>

<p>Trân trọng,</p>
<p>Đội ngũ hỗ trợ của chúng tôi</p>
`,
      });

      console.log("Đã gửi email thông báo đến người dùng còn 7 ngày hết hạn!");
    } else {
      resolve("Không cần gửi email");
    }
  });
}
