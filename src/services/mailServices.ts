"use server";
import transporter from "@/lib/mail";
import { getEmailHTML } from "@/utils/emailUltils";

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
    const info = await transporter.sendMail({
      to,
      subject,
      html: getEmailHTML({ subject, content }),
      from: `"UYU" ${process.env.DEFAULT_EMAIL}`, // From mặc định
      replyTo: process.env.DEFAULT_EMAIL, // Reply-to mặc định
    });

    console.log("Email đã được gửi:", info.messageId);
  } catch (error) {
    console.error("Lỗi khi gửi email:", error);
  }
}
