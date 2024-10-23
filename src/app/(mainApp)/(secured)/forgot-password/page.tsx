
import { withAuth } from '@/app/hoc/withAuth';
import ForgotPasswordForm from '@/ui/Secured/ForgotPasswordForm';

function ForgotPasswordPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <ForgotPasswordForm />
        </div>
    );
}


export default withAuth(ForgotPasswordPage)