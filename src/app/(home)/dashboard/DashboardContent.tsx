// src/app/dashboard/DashboardContent.tsx

import { getCurrentUser } from '../../../lib/auth';
import { logoutUser } from '../../actions/logoutActions';

export default async function DashboardContent() {
    const user = await getCurrentUser();

    if (!user) {
        // Middleware đã xử lý chuyển hướng, nhưng để đảm bảo tính nhất quán
        return (
            <div className="h-full flex items-center justify-center">
                <p className="text-center text-red-600">You are not authenticated. Redirecting to login...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col items-center justify-center">
            <h1 className="text-4xl font-bold mb-4 text-blue-600">Welcome to X Builder, {user.username || user.email}!</h1>
            <p className="text-gray-700 mb-6">This is your protected dashboard.</p>
            <form action={logoutUser}>
                <button
                    type="submit"
                    className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition duration-200"
                >
                    Logout
                </button>
            </form>
        </div>
    );
}
