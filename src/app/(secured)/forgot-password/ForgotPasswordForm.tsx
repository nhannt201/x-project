// src/app/forgot-password/ForgotPasswordForm.tsx

'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { forgotPassword } from '../../actions/forgotPasswordActions';

export default function ForgotPasswordForm() {
    const [form, setForm] = useState<{ email: string }>({
        email: '',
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

        try {
            await forgotPassword({ email: form.email });
            setMessage('If this email exists, a password reset link has been sent.');
        } catch (error: any) {
            setMessage(error.message || 'An error occurred. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h1 className="text-2xl font-bold mb-6 text-blue-600 text-center">Forgot Password</h1>
                {message && (
                    <p
                        className={`mb-4 text-center ${message.includes('sent') ? 'text-green-600' : 'text-red-600'
                            }`}
                    >
                        {message}
                    </p>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-blue-300 rounded mt-1 focus:outline-none focus:border-blue-500"
                            placeholder="Enter your email"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    >
                        {loading ? 'Processing...' : 'Send Reset Link'}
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
