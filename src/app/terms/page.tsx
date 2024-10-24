// src/app/terms/page.tsx

'use client';

import Link from 'next/link';

const TermsOfService: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-900 text-white py-8 px-4">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="text-5xl font-extrabold mb-8 block text-center">
                    UYU
                </Link>
                <h1 className="text-3xl font-semibold mb-6 text-center">Điều khoản Dịch vụ</h1>

                <section className="mb-8">
                    <p className="mb-4">
                        Chào mừng bạn đến với <strong>UYU</strong>, nền tảng thiết kế web trực tuyến do <strong>Công ty 5Canh</strong> phát triển. Bằng việc sử dụng dịch vụ của chúng tôi, bạn đồng ý tuân thủ các điều khoản dưới đây.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">1. Mô tả Dịch vụ</h2>
                    <p className="mb-4">
                        <strong>UYU</strong> cung cấp các dịch vụ sau:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li>Công cụ thiết kế web trực tuyến dễ sử dụng.</li>
                        <li>Dịch vụ lưu trữ web sau khi thiết kế.</li>
                        <li>Cho thuê dịch vụ và lưu trữ theo hình thức hàng tháng.</li>
                        <li>Mẫu giao diện sẵn có đa dạng để lựa chọn.</li>
                        <li>Tùy chọn tên miền tùy chỉnh (có thể có quảng cáo trên gói miễn phí).</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">2. Tài khoản Người dùng</h2>
                    <p className="mb-4">
                        Để sử dụng dịch vụ, bạn cần đăng ký một tài khoản. Thông tin cá nhân thu thập bao gồm:
                    </p>
                    <ul className="list-disc list-inside mb-4">
                        <li>Tên đầy đủ.</li>
                        <li>Email.</li>
                        <li>Số điện thoại.</li>
                        <li>Địa chỉ liên hệ.</li>
                        <li>Thông tin công ty (nếu có).</li>
                        <li>Thông tin thanh toán để xuất hóa đơn điện tử sau khi giao dịch.</li>
                    </ul>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">3. Thanh toán và Hoàn tiền</h2>
                    <p className="mb-4">
                        Các dịch vụ trả phí của <strong>UYU</strong> sẽ không được hoàn lại sau khi thanh toán, trừ một số trường hợp đặc biệt như lỗi hệ thống thanh toán hoặc các trường hợp đặc biệt được xác nhận bởi <strong>UYU</strong>.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">4. Quyền Sở hữu Trí tuệ</h2>
                    <p className="mb-4">
                        <strong>UYU</strong> chỉ cung cấp nền tảng thiết kế web. Nội dung do người dùng tạo ra thuộc sở hữu của họ. Người dùng tự do thiết kế và chịu trách nhiệm hoàn toàn về nội dung mình tạo ra. Trong trường hợp vi phạm, <strong>UYU</strong> có quyền gỡ bỏ nội dung vi phạm hoặc chặn tài khoản của người dùng.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">5. Hành vi Người dùng</h2>
                    <p className="mb-4">
                        Người dùng không được phép sử dụng dịch vụ của <strong>UYU</strong> cho các mục đích bất hợp pháp, vi phạm pháp luật hoặc không phù hợp. <strong>UYU</strong> có quyền chặn tài khoản và gỡ bỏ nội dung vi phạm mà không cần thông báo trước.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">6. Luật Pháp Áp dụng</h2>
                    <p className="mb-4">
                        Các điều khoản này được điều chỉnh và hiểu theo luật pháp của <strong>Việt Nam</strong>. Mọi tranh chấp phát sinh từ hoặc liên quan đến các điều khoản này sẽ được giải quyết tại tòa án có thẩm quyền tại <strong>Việt Nam</strong>.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">7. Giải quyết Tranh chấp</h2>
                    <p className="mb-4">
                        Trong trường hợp có tranh chấp giữa người dùng và <strong>UYU</strong>, các bên sẽ ưu tiên giải quyết thông qua thương lượng. Nếu không đạt được thỏa thuận, tranh chấp sẽ được giải quyết tại tòa án có thẩm quyền theo quy định của luật pháp Việt Nam.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-2xl font-semibold mb-4">8. Quảng cáo và Tên miền Tùy chỉnh</h2>
                    <p className="mb-4">
                        <strong>UYU</strong> cung cấp tùy chọn tên miền tùy chỉnh cho người dùng. Với gói miễn phí, <strong>UYU</strong> có thể hiển thị quảng cáo hoặc liên kết ngược (backlink) dưới chân trang web của bạn.
                    </p>
                </section>

                <section className="mb-8">
                    <p>
                        Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với bộ phận hỗ trợ của chúng tôi hoặc thông qua email: <a href="mailto:hello@5canh.com" className="text-blue-400 hover:underline">hello@5canh.com</a>
                    </p>
                </section>

            </div>
        </div>
    );
};

export default TermsOfService;
