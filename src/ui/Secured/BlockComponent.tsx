import Link from 'next/link';
import { FiAlertCircle } from 'react-icons/fi';

const BlockComponent: React.FC = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black p-6">
            <div className="bg-gray-800 rounded-lg shadow-2xl p-12 max-w-md w-full text-center border border-red-600">
                <FiAlertCircle className="text-red-600 text-8xl mx-auto mb-6" />
                <h1 className="text-4xl font-extrabold text-red-600 mb-4">
                    Tài khoản của bạn đã bị chặn
                </h1>
                <p className="text-gray-300 text-lg mb-8">
                    Tài khoản của bạn đã bị chặn do vi phạm chính sách của chúng tôi.
                    Vui lòng liên hệ với bộ phận hỗ trợ để biết thêm chi tiết.
                </p>
                <Link
                    href="/support"
                    className="inline-block bg-red-700 text-white px-6 py-3 rounded-full hover:bg-red-800 transition duration-300 ease-in-out transform hover:scale-105"
                >
                    Liên hệ Hỗ trợ
                </Link>
            </div>
        </div>
    );
};

export default BlockComponent;
