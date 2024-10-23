
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { confirmEmail } from '@/app/actions/confirmEmailActions';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Footer from './Footer';
import Link from 'next/link';

interface Message {
    text: string;
    type: 'success' | 'error';
}

export default function ConfirmEmailComponent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [message, setMessage] = useState<Message | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const confirm = async () => {
            const confirmation = searchParams.get('confirmation');
            if (!confirmation) {
                setMessage({ text: 'Liên kết xác nhận không hợp lệ.', type: 'error' });
                setLoading(false);
                return;
            }

            try {
                await confirmEmail({ confirmation });
                setMessage({ text: 'Xác nhận email thành công. Đang chuyển hướng đến bảng điều khiển...', type: 'success' });
                setTimeout(() => {
                    router.push('/dashboard');
                }, 2000);
            } catch (error: unknown) {
                if (error instanceof Error) {
                    setMessage({ text: error.message || 'Xác nhận email thất bại.', type: 'error' });
                } else {
                    setMessage({ text: 'Xác nhận email thất bại.', type: 'error' });
                }
            } finally {
                setLoading(false);
            }
        };

        confirm();
    }, [searchParams, router]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900">
            <Link href="/" className="text-6xl font-extrabold mb-8 text-white">
                UYU
            </Link>
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md text-center">
                <h2 className="text-3xl font-semibold mb-6 text-white">Xác nhận Email</h2>
                {loading ? (
                    <p className="text-gray-400">Đang xử lý...</p>
                ) : message ? (
                    <div
                        className={`mb-4 px-4 py-2 rounded ${message.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                            }`}
                    >
                        {message.type === 'success' ? (
                            <FaCheckCircle className="inline-block mr-2" />
                        ) : (
                            <FaTimesCircle className="inline-block mr-2" />
                        )}
                        {message.text}
                    </div>
                ) : null}
            </div>
            <Footer />
        </div>
    );
}
