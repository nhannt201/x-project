export const getEmailHTML = ({
  subject,
  content,
}: {
  subject: string;
  content: string;
}) => {
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject} - UYU System</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 8px;
            overflow: hidden;
        }
        .header {
            background-color: #0d7ed2;
            color: #fff;
            padding: 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 20px;
        }
        .content p {
            line-height: 1.6;
            margin: 10px 0;
        }
        .content a {
            color: #0d7ed2;
            text-decoration: none;
        }
        .footer {
            background-color: #f4f4f4;
            text-align: center;
            padding: 15px;
            font-size: 14px;
            color: #666;
            border-top: 1px solid #ddd;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>Công ty TNHH Công Nghệ Phần Mềm 5Canh</h1>
            <p>Sản phẩm UYU - Trình Tạo Website Tùy Chỉnh</p>
        </div>
        <!-- Content -->
        <div class="content">
         ${content}
        </div>
        <!-- Footer -->
        <div class="footer">
            <p><strong>Công ty TNHH Công Nghệ Phần Mềm 5Canh</strong></p>
            <p>Email hỗ trợ: <a href="mailto:hello@5canh.com">hello@5canh.com</a> | Hotline: (+84) 858 449 469</p>
            <p>Địa chỉ: Số 243, Tổ 7 Ấp 4, Xã Bình Hàng Trung, Huyện Cao Lãnh, Tỉnh Đồng Tháp</p>
            <p>Sản phẩm: UYU - Trình Tạo Website Tùy Chỉnh</p>
            <p>Đây là email tự động. Vui lòng không phản hồi lại email này.</p>
        </div>
    </div>
</body>
</html>
`;
};
