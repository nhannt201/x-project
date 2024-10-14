// src/app/reset-password/ResetPasswordForm.tsx

'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { resetPassword } from '../../actions/resetPasswordActions';

export default function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [form, setForm] = useState<{ password: string; confirmPassword: string }>({
        password: '',
        confirmPassword: '',
    });
    const [message, setMessage] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const code = searchParams.get('code');
        if (!code) {
            setMessage('Invalid password reset link.');
            setLoading(false);
            return;
        }

        if (form.password !== form.confirmPassword) {
            setMessage('Passwords do not match.');
            setLoading(false);
            return;
        }

        try {
            await resetPassword({ code, password: form.password });
            setMessage('Password has been reset successfully. Redirecting to login...');
            setTimeout(() => {
                router.push('/dashboard'); // Chuyển hướng ngay lập tức sau khi đặt lại mật khẩu
            }, 2000);
        } catch (error: any) {
            setMessage(error.message || 'Password reset failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h1 className="text-2xl font-bold mb-6 text-blue-600 text-center">Reset Password</h1>
                {message && (
                    <p
                        className={`mb-4 text-center ${message.includes('successfully') ? 'text-green-600' : 'text-red-600'
                            }`}
                    >
                        {message}
                    </p>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700">New Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-blue-300 rounded mt-1 focus:outline-none focus:border-blue-500"
                            placeholder="Enter your new password"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700">Confirm New Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-blue-300 rounded mt-1 focus:outline-none focus:border-blue-500"
                            placeholder="Confirm your new password"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Processing...' : 'Reset Password'}
                    </button>
                </form>
                <p className="mt-4 text-center text-gray-600">
                    Remembered your password?{' '}
                    <Link href="/login" className="text-blue-600 hover:underline">
                        Login here
                    </Link>
                </p>
            </div>
        </div>
    );
}
