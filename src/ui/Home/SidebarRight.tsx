"use client";

import React from "react";
import StorageIconBar from "@/ui/Shared/StorageIconBar";
import FeedbackIconBar from "@/ui/Shared/FeedbackIconBar";

const SidebarRight: React.FC = () => {
  return (
    <div className="w-12 bg-gray-800 flex flex-col items-center py-4 overflow-visible relative">
      <div className="flex flex-col space-y-3 items-center">
        <StorageIconBar />
        <FeedbackIconBar />
      </div>
    </div>
  );
};

export default SidebarRight;
