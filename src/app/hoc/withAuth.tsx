// src/hoc/withAuth.tsx

import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';

/**
 * Higher-Order Function to wrap protected pages.
 * Nếu người dùng đã đăng nhập, chuyển hướng đến /dashboard.
 * Ngược lại, hiển thị component con.
 *
 * @param Component - Component gốc cần được bảo vệ
 * @returns Component mới với logic kiểm tra đăng nhập
 */
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
    const AuthenticatedComponent = async (props: P) => {
        const user = await getCurrentUser();

        if (user.id !== -1) {
            // Nếu đã đăng nhập, chuyển hướng đến dashboard
            redirect('/dashboard');
        }

        // Nếu chưa đăng nhập, hiển thị component con
        return <Component {...props} />;
    };

    return AuthenticatedComponent;
}
