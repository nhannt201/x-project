// src/app/login/page.tsx

import { withAuth } from '@/app/hoc/withAuth';
import LoginForm from '@/ui/Secured/LoginForm';

function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <LoginForm />
        </div>
    );
}


export default withAuth(LoginPage)