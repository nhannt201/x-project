import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";

// Cấu hình transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
  defaults: {
    from: `"Hệ thống UYU" ${process.env.DEFAULT_EMAIL}`, // From mặc định
    replyTo: process.env.DEFAULT_EMAIL, // Reply-to mặc định
  },
  tls: {
    rejectUnauthorized: false, // Bỏ qua lỗi chứng chỉ SSL tự ký
  },
} as SMTPTransport.Options);

export default transporter;
