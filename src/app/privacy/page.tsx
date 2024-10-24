// src/app/privacy/page.tsx

'use client';

import Link from 'next/link';

const PrivacyPolicy: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-900 text-white py-8 px-4">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="text-5xl font-extrabold mb-8 block text-center">
                    UYU
                </Link>
                <h1 className="text-3xl font-semibold mb-6 text-center">Chính sách Bảo mật</h1>

                <section className="mb-8">
                    <p className="mb-4">
                        Tại <strong>UYU</strong>, chúng tôi cam kết bảo vệ quyền riêng tư và dữ liệu cá nhân của bạn. Chính sách này giải thích cách chúng tôi thu thập, sử dụng và bảo vệ thông tin của bạn.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">1. Thông tin Chúng tôi Thu thập</h2>
                    <p className="mb-4">
                        Chúng tôi thu thập các loại thông tin sau từ người dùng:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li><strong>Thông tin cá nhân:</strong> Tên, email, số điện thoại, địa chỉ liên hệ, thông tin công ty.</li>
                        <li><strong>Thông tin thanh toán:</strong> Chi tiết giao dịch để xử lý thanh toán và xuất hóa đơn điện tử.</li>
                        <li><strong>Thông tin sử dụng:</strong> Dữ liệu về cách bạn sử dụng dịch vụ của chúng tôi để cải thiện trải nghiệm người dùng.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">2. Cách Chúng tôi Sử dụng Thông tin</h2>
                    <p className="mb-4">
                        Thông tin cá nhân của bạn được sử dụng cho các mục đích sau:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li>Quản lý và duy trì tài khoản của bạn.</li>
                        <li>Cung cấp và cải thiện dịch vụ của <strong>UYU</strong>.</li>
                        <li>Xuất hóa đơn điện tử theo yêu cầu của pháp luật Việt Nam.</li>
                        <li>Gửi thông tin cập nhật, khuyến mãi (nếu bạn đồng ý nhận).</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">3. Chia sẻ Thông tin với Bên Thứ ba</h2>
                    <p className="mb-4">
                        Chúng tôi không chia sẻ thông tin cá nhân của bạn với bên thứ ba, trừ khi:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li>Cần thiết để cung cấp dịch vụ cho bạn (ví dụ: xử lý thanh toán).</li>
                        <li>Được yêu cầu bởi pháp luật hoặc cơ quan chức năng.</li>
                        <li>Để bảo vệ quyền lợi của <strong>UYU</strong> và người dùng.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">4. Bảo mật Thông tin</h2>
                    <p className="mb-4">
                        Chúng tôi áp dụng các biện pháp bảo mật phù hợp để bảo vệ thông tin cá nhân của bạn khỏi truy cập trái phép, mất mát hoặc tiết lộ. Tuy nhiên, không có phương thức truyền tải qua internet hoặc lưu trữ điện tử nào là hoàn toàn an toàn.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">5. Quyền của Bạn</h2>
                    <p className="mb-4">
                        Bạn có quyền:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li>Truy cập, chỉnh sửa hoặc xóa thông tin cá nhân của mình.</li>
                        <li>Yêu cầu chúng tôi ngừng sử dụng thông tin cá nhân của bạn cho các mục đích marketing.</li>
                        <li>Liên hệ với chúng tôi để biết thêm chi tiết về chính sách bảo mật này.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">6. Cookies và Công nghệ Theo dõi</h2>
                    <p className="mb-4">
                        Chúng tôi sử dụng cookies và các công nghệ theo dõi khác để cải thiện trải nghiệm người dùng, phân tích lưu lượng truy cập và cung cấp nội dung cá nhân hóa. Bạn có thể điều chỉnh cài đặt trình duyệt để từ chối cookies, nhưng điều này có thể ảnh hưởng đến khả năng sử dụng một số tính năng của <strong>UYU</strong>.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">7. Thay đổi Chính sách</h2>
                    <p className="mb-4">
                        <strong>UYU</strong> có thể cập nhật chính sách này theo thời gian. Mọi thay đổi sẽ được thông báo trên trang web của chúng tôi. Bạn nên kiểm tra chính sách bảo mật định kỳ để cập nhật các thay đổi.
                    </p>
                </section>

                <section className="mb-8">
                    <p>
                        Nếu bạn có bất kỳ câu hỏi nào về <strong>Chính sách Bảo mật</strong>, vui lòng liên hệ chúng tôi qua email: <a href="mailto:hello@5canh.com" className="text-blue-400 hover:underline">hello@5canh.com</a>
                    </p>
                </section>

            </div>
        </div>
    );
};

export default PrivacyPolicy;
