'use client';


import AccountSettings from "@/ui/Home/Setting/AccountSettings"
import { useState } from "react";

function Setting() {
    const [currentBalance, setCurrentBalance] = useState<number>(1000000); // Giả định số tiền hiện có là 1,000,000 VND
    const [userName, setUserName] = useState<string>('Nguyễn Văn A'); // Giả định tên người dùng
    const [userEmail, setUserEmail] = useState<string>('nguyenvana@example.com'); // Giả định email người dùng

    const handleLogout = () => {
        // Logic logout (ví dụ như xóa token, chuyển hướng)
        // router.push('/login'); // Giả định sau khi logout, sẽ chuyển hướng về trang đăng nhập
    };

    const handleDeleteAccount = () => {
        // Logic xóa tài khoản (ví dụ như gọi API)
        alert('Yêu cầu xóa tài khoản đã được gửi.');
    };

    return (
        <AccountSettings
            currentBalance={currentBalance}
            userName={userName}
            userEmail={userEmail}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
        />
    );
}

export default Setting