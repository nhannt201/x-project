'use client';

import { FC } from "react";
import { FaFacebook, FaGoogle, FaPaypal } from "react-icons/fa";
import { AiFillDelete, AiOutlineLogout } from "react-icons/ai";

interface AccountSettingsProps {
    currentBalance: number;
    userName: string;
    userEmail: string;
    onLogout: () => void;
    onDeleteAccount: () => void;
}

const AccountSettings: FC<AccountSettingsProps> = ({ currentBalance, userName, userEmail, onLogout, onDeleteAccount }) => {
    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4 md:mb-4">Account Settings</h2>

            <div className="mb-4">
                <h3 className="font-semibold text-lg">Số tiền hiện có:</h3>
                <p className="text-xl text-green-600">{currentBalance.toLocaleString()} VND</p>
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-lg">Phương thức nạp tiền:</h3>
                <div className="flex space-x-4">
                    <button className="flex items-center space-x-2 py-2 px-4 bg-purple-100 rounded-lg hover:bg-purple-200">
                        <FaPaypal className="text-purple-500" />
                        <span>Momo</span>
                    </button>
                    <button className="flex items-center space-x-2 py-2 px-4 bg-blue-100 rounded-lg hover:bg-blue-200">
                        <FaPaypal className="text-blue-500" />
                        <span>Paypal</span>
                    </button>
                    <button className="flex items-center space-x-2 py-2 px-4 bg-gray-100 rounded-lg hover:bg-gray-200">
                        <span>CK</span>
                    </button>
                </div>
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-lg">Phương thức đăng nhập:</h3>
                <div className="flex space-x-4">
                    <button className="flex items-center space-x-2 py-2 px-4 bg-red-100 rounded-lg hover:bg-red-200">
                        <FaGoogle className="text-red-500" />
                        <span>Google</span>
                    </button>
                    <button className="flex items-center space-x-2 py-2 px-4 bg-blue-100 rounded-lg hover:bg-blue-200">
                        <FaFacebook className="text-blue-600" />
                        <span>Facebook</span>
                    </button>
                </div>
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-lg">Thông tin tài khoản:</h3>
                <p className="text-gray-700">Tên: {userName}</p>
                <p className="text-gray-700">Email: {userEmail}</p>
            </div>

            <div className="flex justify-between mt-6">
                <button
                    onClick={onLogout}
                    className="flex items-center space-x-2 py-2 px-4 bg-gray-100 text-red-600 rounded-lg hover:bg-gray-200"
                >
                    <AiOutlineLogout />
                    <span>Logout</span>
                </button>

                <button
                    onClick={onDeleteAccount}
                    className="flex items-center space-x-2 py-2 px-4 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                >
                    <AiFillDelete />
                    <span>Yêu cầu xóa tài khoản</span>
                </button>
            </div>
        </div>
    );
};

export default AccountSettings;
