
import ResetPasswordForm from '@/ui/Secured/ResetPasswordForm';
import { redirect } from 'next/navigation';
import { FC } from 'react';
export const experimental_ppr = true

interface ResetPasswordPageProps {
    searchParams: { [key: string]: string | string[] | undefined };
}

const ResetPasswordPage: FC<ResetPasswordPageProps> = ({ searchParams }) => {
    const code = searchParams.code;

    if (!code) {
        redirect('/forgot-password');
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <ResetPasswordForm />
        </div>
    );
};

export default ResetPasswordPage;
