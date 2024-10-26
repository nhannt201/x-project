import React from 'react';

const RechargeSkeleton = () => {
    return (
        <div className="flex flex-col items-center justify-center w-full h-full animate-pulse">
            {/* Title Placeholder */}
            <div className="bg-gray-200 rounded h-8 w-3/4 mb-6"></div>

            {/* Amount Selection Placeholders */}
            <div className="w-3/4 grid grid-cols-2 gap-4 mb-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                    <div
                        key={item}
                        className="flex items-center justify-center p-4 border rounded bg-gray-200"
                    >
                        {/* Icon Placeholder */}
                        <div className="w-6 h-6 bg-gray-300 rounded-full mr-2"></div>
                        {/* Label Placeholder */}
                        <div className="w-20 h-4 bg-gray-300 rounded"></div>
                    </div>
                ))}
            </div>

            {/* Top-Up Button Placeholder */}
            <div className="w-3/4 h-12 bg-gray-200 rounded"></div>
        </div>
    );
};

export default RechargeSkeleton;
