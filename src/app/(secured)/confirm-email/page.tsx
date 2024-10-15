
import { withAuth } from '@/app/hoc/withAuth';
import ConfirmEmail from '@/ui/Secured/ConfirmEmail';

function ConfirmEmailPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-primary-light">
            <ConfirmEmail />
        </div>
    );
}

export default withAuth(ConfirmEmailPage)