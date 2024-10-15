// src/app/forgot-password/ForgotPasswordForm.tsx

'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { forgotPassword } from '@/app/actions/forgotPasswordActions';
import { FaEnvelope } from 'react-icons/fa';
import Footer from './Footer';

export default function ForgotPasswordForm() {
    const [form, setForm] = useState<{ email: string }>({
        email: '',
    });
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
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
                text: 'If this email exists, a password reset link has been sent.',
                type: 'success',
            });
        } catch (error: any) {
            setMessage({ text: error.message || 'An error occurred. Please try again later.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900">
            <h1 className="text-6xl font-extrabold mb-8 text-white">UYU</h1>
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-3xl font-semibold mb-6 text-white text-center">Forgot Password</h2>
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
                        {loading ? 'Processing...' : 'Send Reset Link'}
                    </button>
                    <div className="mt-4 text-center text-gray-400">
                        <p>
                            Remembered your password?{' '}
                            <Link href="/sign-in" className="text-white hover:underline">
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
            <Footer />
        </div>
    );
}
