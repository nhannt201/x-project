import LoginForm from '@/ui/Secured/LoginForm';

export const experimental_ppr = true


function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <LoginForm />
        </div>
    );
}


export default LoginPage