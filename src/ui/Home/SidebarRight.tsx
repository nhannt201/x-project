"use client";

import React from "react";
import StorageComponent from "@/ui/Shared/StorageComponent";

const SidebarRight: React.FC = () => {
  return (
    <div className="w-12 bg-gray-800 flex flex-col items-center py-4 overflow-visible relative">
      <StorageComponent />
    </div>
  );
};

export default SidebarRight;
