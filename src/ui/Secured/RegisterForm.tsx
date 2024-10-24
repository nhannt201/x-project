'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { registerUser } from '@/app/actions/registerActions';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Footer from './Footer';

interface Message {
    text: string;
    type: 'success' | 'error';
}

export default function RegisterForm() {
    const [form, setForm] = useState<{
        email: string;
        password: string;
        confirmPassword: string;
    }>({
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [message, setMessage] = useState<Message | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
    const [agreed, setAgreed] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCheckboxChange = (e: ChangeEvent<HTMLInputElement>) => {
        setAgreed(e.target.checked);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        if (form.password !== form.confirmPassword) {
            setMessage({ text: 'Mật khẩu không khớp.', type: 'error' });
            setLoading(false);
            return;
        }

        if (!agreed) {
            setMessage({ text: 'Bạn phải đồng ý với Điều khoản Dịch vụ và Chính sách Bảo mật.', type: 'error' });
            setLoading(false);
            return;
        }

        try {
            await registerUser({ email: form.email, password: form.password });
            setMessage({
                text: 'Đăng ký thành công! Vui lòng kiểm tra email của bạn để xác nhận.',
                type: 'success',
            });
            setForm({
                email: '',
                password: '',
                confirmPassword: '',
            });
            setAgreed(false);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setMessage({ text: error.message || 'Đăng ký thất bại.', type: 'error' });
            } else {
                setMessage({ text: 'Đăng ký thất bại.', type: 'error' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900 px-4">
            <Link href="/" className="text-6xl font-extrabold mb-8 text-white">
                UYU
            </Link>
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-3xl font-semibold mb-6 text-white text-center">Đăng ký</h2>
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
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <FaLock className="text-gray-400 mr-3" />
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            required
                            className="bg-transparent w-full text-white placeholder-gray-500 focus:outline-none"
                            placeholder="Xác nhận mật khẩu"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="ml-2 focus:outline-none"
                        >
                            {showConfirmPassword ? (
                                <FaEyeSlash className="text-gray-400" />
                            ) : (
                                <FaEye className="text-gray-400" />
                            )}
                        </button>
                    </div>

                    {/* Checkbox Xác nhận Điều khoản Dịch vụ và Chính sách Bảo mật */}
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="terms"
                            checked={agreed}
                            onChange={handleCheckboxChange}
                            className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="terms" className="ml-2 text-gray-400 text-sm">
                            Bằng cách đăng ký, tôi đồng ý với{' '}
                            <Link href="/terms" className="text-blue-400 hover:underline">
                                Điều khoản Dịch vụ
                            </Link>{' '}
                            và{' '}
                            <Link href="/privacy" className="text-blue-400 hover:underline">
                                Chính sách Bảo mật
                            </Link> của UYU.
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !agreed}
                        className={`w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200 ${loading || !agreed ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Đang xử lý...' : 'Đăng ký'}
                    </button>
                    <div className="mt-4 text-center text-gray-400">
                        <p>
                            Đã có tài khoản?{' '}
                            <Link href="/sign-in" className="text-white hover:underline" prefetch>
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
