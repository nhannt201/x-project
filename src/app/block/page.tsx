// src/app/block/page.tsx
import Link from 'next/link';

const BlockPage: React.FC = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
                <h1 className="text-3xl font-semibold text-red-600 mb-4">
                    Tài khoản của bạn đã bị chặn
                </h1>
                <p className="text-gray-700 mb-6">
                    Tài khoản của bạn đã bị chặn do vi phạm chính sách của chúng tôi hoặc email của bạn chưa được xác thực. Vui lòng liên hệ với bộ phận hỗ trợ để biết thêm chi tiết.
                </p>
                <Link
                    href="/support"
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                    Liên hệ Hỗ trợ
                </Link>
            </div>
        </div>
    );
};

export default BlockPage;
