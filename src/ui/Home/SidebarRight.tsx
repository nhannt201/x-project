"use client";

import React from "react";
import StorageIconBar from "@/ui/Shared/StorageIconBar";
import FeedbackIconBar from "@/ui/Shared/FeedbackIconBar";
import SupportIconBar from "@/ui/Shared/SupportIconBar";

const SidebarRight: React.FC = () => {
  return (
    <div className="fixed right-0 flex flex-col items-center bg-gray-800 p-2 w-12 h-screen shadow-lg z-10">
      <div className="flex flex-col items-center">
        <div className="mb-3">
          <StorageIconBar />
        </div>
        <div className="mb-3">
          <FeedbackIconBar />
        </div>
        <div className="mb-3">
          <SupportIconBar />
        </div>
      </div>
    </div>
  );
};

export default SidebarRight;
