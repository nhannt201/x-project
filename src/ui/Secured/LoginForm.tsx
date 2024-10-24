'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/app/actions/loginActions';
import { FaUser, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Footer from './Footer';

export default function LoginForm() {
    const route = useRouter()
    const [form, setForm] = useState<{ email: string; password: string }>({
        email: '',
        password: '',
    });
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await loginUser(form);
            setMessage({ text: 'Đăng nhập thành công! Đang chuyển hướng...', type: 'success' });
            route.push('/dashboard')
        } catch (error: unknown) {
            if (error instanceof Error) {
                setMessage({ text: error.message || 'Đăng nhập thất bại.', type: 'error' });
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
                <h2 className="text-3xl font-semibold mb-6 text-white text-center">Đăng nhập</h2>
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
                        <FaUser className="text-gray-400 mr-3" />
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
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <FaLock className="text-gray-400 mr-3" />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
                            placeholder="Mật khẩu"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="ml-2 focus:outline-none"
                        >
                            {showPassword ? (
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
                        {loading ? 'Đang xử lý...' : 'Đăng nhập'}
                    </button>
                    <div className="mt-4 text-center text-gray-400">
                        <p>
                            Chưa có tài khoản?{' '}
                            <Link href="/sign-up" className="text-white hover:underline">
                                Đăng ký tại đây
                            </Link>
                        </p>
                        <p className="mt-2">
                            Quên mật khẩu?{' '}
                            <Link href="/forgot-password" className="text-white hover:underline">
                                Đặt lại tại đây
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
}
