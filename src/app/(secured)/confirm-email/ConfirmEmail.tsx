// src/app/confirm-email/ConfirmEmail.tsx

'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { confirmEmail } from '../../actions/confirmEmailActions';

export default function ConfirmEmailComponent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [message, setMessage] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const confirm = async () => {
            const confirmation = searchParams.get('confirmation');
            if (!confirmation) {
                setMessage('Invalid confirmation link.');
                setLoading(false);
                return;
            }

            try {
                await confirmEmail({ confirmation });
                setMessage('Email confirmed successfully. Redirecting to login...');
                setTimeout(() => {
                    router.push('/dashboard'); // Chuyển hướng ngay lập tức sau khi đặt lại mật khẩu
                }, 2000);
            } catch (error: any) {
                setMessage(error.message || 'Email confirmation failed.');
            } finally {
                setLoading(false);
            }
        };

        confirm();
    }, [searchParams, router]);

    return (
        <div className="flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
                <h1 className="text-2xl font-bold mb-6 text-blue-600">Confirm Email</h1>
                <p className="text-gray-700">{message}</p>
                {loading && <p className="mt-4 text-blue-600">Processing...</p>}
            </div>
        </div>
    );
}
