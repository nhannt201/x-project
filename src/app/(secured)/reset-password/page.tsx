
import { withAuth } from '@/app/hoc/withAuth';
import ResetPasswordForm from '@/ui/Secured/ResetPasswordForm';

function ResetPasswordPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <ResetPasswordForm />
        </div>
    );
}

export default withAuth(ResetPasswordPage)