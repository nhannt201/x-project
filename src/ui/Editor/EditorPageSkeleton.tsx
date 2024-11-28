import Image from "next/image";
import React from "react";
import Link from "next/link";
import { Tooltip } from "@mui/material";
import { FiArrowLeft } from "react-icons/fi";

const EditorPageSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="relative flex justify-between items-center bg-gray-900 text-white px-3 py-2">
        <div className="flex items-center space-x-2">
          <Link
            href="/projects"
            prefetch
            className="flex items-center space-x-2"
          >
            <Tooltip title="Quay về danh sách web">
              <FiArrowLeft className="text-lg" />
            </Tooltip>
          </Link>
          <Image
            src="/images/mini-logo.png"
            alt="Logo UYU"
            width={50}
            height={19}
          />
        </div>
        <div className="h-8 w-32 bg-gray-700 rounded-md animate-pulse"></div>

        <div className="flex items-center space-x-3">
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Left Sidebar */}
        <div className="w-12 bg-gray-800 flex flex-col items-center py-4 space-y-3 overflow-visible">
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
          <div className="h-7 w-7 bg-gray-700 rounded-md animate-pulse"></div>
        </div>
        <div className="w-64 bg-white flex flex-col items-center py-4 space-y-3 overflow-visible">
          <div className="h-7 w-54 bg-gray-700 animate-pulse"></div>
        </div>

        {/* Main Content */}
        <main className="flex-1 h-screen overflow-y-auto bg-gray-100 p-8">
          <div className="h-screen w-[1280px] bg-gray-300 rounded-md mx-auto"></div>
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

export default EditorPageSkeleton;
