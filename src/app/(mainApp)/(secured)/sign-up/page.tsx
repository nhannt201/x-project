
import { withAuth } from '@/app/hoc/withAuth';
import RegisterForm from '@/ui/Secured/RegisterForm';

function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <RegisterForm />
        </div>
    );
}
export default withAuth(RegisterPage)