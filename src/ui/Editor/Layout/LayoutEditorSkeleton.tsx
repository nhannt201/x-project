import React from "react";

const LayoutEditorSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <div className="flex flex-1">
        {/* Main Content */}
        <main className="flex-1 h-screen overflow-y-auto bg-gray-100 p-8">
          <div className="h-screen w-[1280px] bg-gray-300 rounded-md mx-auto animate-pulse"></div>
        </main>

        {/* Right Sidebar */}
        <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>

          <div className="w-full h-px bg-gray-700 my-2"></div>

          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>

          <div className="w-full h-px bg-gray-700 my-2"></div>

          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>

          <div className="w-full h-px bg-gray-700 my-2"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>

          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default LayoutEditorSkeleton;
