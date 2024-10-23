// src/app/reset-password/ResetPasswordForm.tsx

'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { resetPassword } from '@/app/actions/resetPasswordActions';
import { FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Footer from './Footer';

interface Message {
    text: string;
    type: 'success' | 'error';
}

export default function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [form, setForm] = useState<{ password: string; confirmPassword: string }>({
        password: '',
        confirmPassword: '',
    });
    const [message, setMessage] = useState<Message | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        const code = searchParams.get('code');
        if (!code) {
            setMessage({ text: 'Liên kết đặt lại mật khẩu không hợp lệ.', type: 'error' });
            setLoading(false);
            return;
        }

        if (form.password !== form.confirmPassword) {
            setMessage({ text: 'Mật khẩu không khớp.', type: 'error' });
            setLoading(false);
            return;
        }

        try {
            await resetPassword({ code, password: form.password });
            setMessage({
                text: 'Mật khẩu đã được đặt lại thành công. Đang chuyển hướng đến trang đăng nhập...',
                type: 'success',
            });
            setTimeout(() => {
                router.push('/sign-in');
            }, 2000);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setMessage({ text: error.message || 'Đặt lại mật khẩu thất bại.', type: 'error' });
            } else {
                setMessage({ text: 'Đặt lại mật khẩu thất bại.', type: 'error' });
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
                <h2 className="text-3xl font-semibold mb-6 text-white text-center">Đặt lại Mật khẩu</h2>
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
                        <FaLock className="text-gray-400 mr-3" />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
                            placeholder="Mật khẩu mới"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="ml-2 focus:outline-none"
                            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                        >
                            {showPassword ? (
                                <FaEyeSlash className="text-gray-400" />
                            ) : (
                                <FaEye className="text-gray-400" />
                            )}
                        </button>
                    </div>
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <FaLock className="text-gray-400 mr-3" />
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            required
                            className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
                            placeholder="Xác nhận mật khẩu mới"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="ml-2 focus:outline-none"
                            aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                        >
                            {showConfirmPassword ? (
                                <FaEyeSlash className="text-gray-400" />
                            ) : (
                                <FaEye className="text-gray-400" />
                            )}
                        </button>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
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
