// components/ProjectsSkeleton.tsx

import React from "react";

const ProjectsSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Main Content */}
      <main className="flex-1 bg-gray-200 p-6 pl-32 pr-32 pb-32">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center mb-6">
          <div className="h-8 bg-gray-300 rounded w-48 animate-pulse"></div>
          <div className="flex items-center space-x-2">
            <div className="h-10 w-32 bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>

        {/* Toolbar Skeleton */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            {/* Search Bar Skeleton */}
            <div className="flex-1 relative">
              <div className="h-10 bg-gray-300 rounded w-full animate-pulse"></div>
            </div>

            {/* Filter, Sort, and View Mode Skeleton */}
            <div className="flex items-center space-x-2 ml-4">
              {/* Filter Button Skeleton */}
              <div className="h-10 w-24 bg-gray-300 rounded animate-pulse"></div>
              {/* Sort Button Skeleton */}
              <div className="h-10 w-24 bg-gray-300 rounded animate-pulse"></div>
              {/* View Mode Toggles Skeleton */}
              <div className="flex items-center space-x-1">
                <div className="h-10 w-10 bg-gray-300 rounded animate-pulse"></div>
                <div className="h-10 w-10 bg-gray-300 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-1 bg-gray-300 rounded animate-pulse mb-6"></div>

          {/* Projects Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow animate-pulse p-4"
              >
                {/* Image Skeleton */}
                <div className="h-32 bg-gray-300 rounded w-full mb-4"></div>
                {/* Title Skeleton */}
                <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                {/* Status Skeleton */}
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectsSkeleton;
