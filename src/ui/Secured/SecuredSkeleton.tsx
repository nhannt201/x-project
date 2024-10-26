'use client';

export default function SecuredSkeleton() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-900 animate-pulse">
            <div className="text-6xl font-extrabold mb-8 text-gray-700 bg-gray-700 h-12 w-24 rounded"></div>
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md space-y-6">
                <div className="h-6 bg-gray-700 rounded w-3/4 mx-auto"></div>
                <div className="space-y-4">
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <div className="w-6 h-6 bg-gray-700 rounded mr-3"></div>
                        <div className="bg-gray-700 h-10 w-full rounded"></div>
                    </div>
                    <div className="flex items-center border-b border-gray-600 py-2">
                        <div className="w-6 h-6 bg-gray-700 rounded mr-3"></div>
                        <div className="bg-gray-700 h-10 w-full rounded"></div>
                        <div className="w-6 h-6 bg-gray-700 rounded ml-2"></div>
                    </div>
                </div>
                <div className="bg-gray-700 h-10 w-full rounded"></div>
                <div className="space-y-2 text-center">
                    <div className="bg-gray-700 h-4 w-1/2 mx-auto rounded"></div>
                    <div className="bg-gray-700 h-4 w-1/2 mx-auto rounded"></div>
                </div>
            </div>
            <div className="mt-8 bg-gray-700 h-6 w-24 rounded"></div>
        </div>
    );
}
