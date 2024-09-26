// src/components/LayoutToolbar.tsx

import React from 'react';

interface LayoutToolbarProps {
    zoomLevel: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFit: () => void;
    onReset: () => void;
}

const LayoutToolbar: React.FC<LayoutToolbarProps> = ({ zoomLevel, onZoomIn, onZoomOut, onFit, onReset }) => {

    return (
        <div className="flex justify-end items-center bg-blue-500 p-2 w-full">
            <div className="flex space-x-2 items-center">
                <button
                    onClick={onZoomOut}
                    className="px-3 py-1 bg-white text-blue-500 rounded hover:bg-gray-200"
                    aria-label="Zoom Out"
                >
                    -
                </button>
                <button
                    onClick={onZoomIn}
                    className="px-3 py-1 bg-white text-blue-500 rounded hover:bg-gray-200"
                    aria-label="Zoom In"
                >
                    +
                </button>
                <button
                    onClick={onFit}
                    className="px-3 py-1 bg-white text-blue-500 rounded hover:bg-gray-200"
                    aria-label="Fit"
                >
                    Fit
                </button>
                <button
                    onClick={onReset}
                    className="px-3 py-1 bg-white text-blue-500 rounded hover:bg-gray-200"
                    aria-label="Reset"
                >
                    Reset
                </button>
                <span className="ml-2  text-white ">{Math.round(zoomLevel * 100)}%</span>
            </div>
        </div>
    );
};

export default LayoutToolbar;
