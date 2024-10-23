
'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { forgotPassword } from '@/app/actions/forgotPasswordActions';
import { FaEnvelope } from 'react-icons/fa';
import Footer from './Footer';

interface Message {
    text: string;
    type: 'success' | 'error';
}

export default function ForgotPasswordForm() {
    const [form, setForm] = useState<{ email: string }>({
        email: '',
    });
    const [message, setMessage] = useState<Message | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await forgotPassword({ email: form.email });
            setMessage({
                text: 'Nếu email này tồn tại, một liên kết đặt lại mật khẩu đã được gửi.',
                type: 'success',
            });
        } catch (error: unknown) {
            if (error instanceof Error) {
                setMessage({ text: error.message || 'Đã xảy ra lỗi. Vui lòng thử lại sau.', type: 'error' });
            } else {
                setMessage({ text: 'Đã xảy ra lỗi. Vui lòng thử lại sau.', type: 'error' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900">
            <Link href="/" className="text-6xl font-extrabold mb-8 text-white">
                UYU
            </Link>
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-3xl font-semibold mb-6 text-white text-center">Quên Mật Khẩu</h2>
                {message && (
                    <div
                        className={`mb-4 px-4 py-2 rounded ${message.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                            }`}
                    >
                        {message.text}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <FaEnvelope className="text-gray-400 mr-3" />
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
                            placeholder="Email"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Đang xử lý...' : 'Gửi Liên kết Đặt lại'}
                    </button>
                    <div className="mt-4 text-center text-gray-400">
                        <p>
                            Đã nhớ mật khẩu?{' '}
                            <Link href="/sign-in" className="text-white hover:underline">
                                Đăng nhập tại đây
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
}
