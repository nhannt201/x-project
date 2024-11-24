import React from "react";
import { IoMdClose } from "react-icons/io";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import ErrorFallback from "@/ui/Shared/ErrorFallback";
import { useCommonState } from "@/stores/useCommonState";

interface CollapsedProps {
  onToggle: () => void;
  children: React.ReactNode;
}

const Collapsed: React.FC<CollapsedProps> = ({ onToggle, children }) => {
  const setShowPopup = useCommonState((state) => state.setShowPopup);

  return (
    <div
      className="relative flex flex-col w-64 border-r border-gray-500 group"
      onPointerLeave={() => setShowPopup(false)}
      onPointerEnter={() => setShowPopup(true)}
    >
      {/* Đưa nút ra ngoài phần `children` */}
      <button
        onClick={() => {
          onToggle();
          setShowPopup(false);
        }}
        className="absolute top-1.5 -right-10 z-50 flex items-center justify-center h-8 w-8 bg-white text-gray-600 rounded-full opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity duration-300 focus:outline-none border border-gray-300"
        aria-label="Thu nhỏ sidebar"
      >
        <IoMdClose className="text-lg" />
      </button>

      <div className="flex-1 p-4 relative">
        <ErrorBoundary errorComponent={ErrorFallback}>{children}</ErrorBoundary>
      </div>
    </div>
  );
};

export default Collapsed;
