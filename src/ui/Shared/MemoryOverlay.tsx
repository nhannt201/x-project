import React, { useEffect } from "react";
import { useUserContext } from "@/contexts/UserContext";
import { FaExclamationTriangle, FaArrowUp, FaHome } from "react-icons/fa";
import { useRouter } from "next/navigation";

type OverlayProps = {
  children: React.ReactNode;
};

const MemoryOverlay: React.FC<OverlayProps> = ({ children }) => {
  const { isMaxStorage } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    if (isMaxStorage) {
      // Ngăn cuộn trang khi overlay hiển thị
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    // Dọn dẹp khi component bị unmount hoặc isMaxStorage thay đổi
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMaxStorage]);

  if (!isMaxStorage) return <>{children}</>;

  const handleUpgrade = () => {
    router.push("/upgrades");
  };

  const handleGoHome = () => {
    router.push("/projects");
  };

  return (
    <div className="relative">
      {children}

      <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-auto text-center">
          <FaExclamationTriangle className="text-yellow-500 text-5xl mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Dung lượng lưu trữ đã đầy
          </h2>
          <p className="text-gray-600 mb-4">
            Trang web của bạn đã vượt quá dung lượng lưu trữ. Vui lòng nâng cấp
            lên gói cao hơn để tiếp tục sử dụng.
          </p>
          <p className="text-gray-600 mb-6">
            Website của bạn vẫn hoạt động bình thường, nhưng bạn không thể chỉnh
            sửa cho đến khi nâng cấp.
          </p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleUpgrade}
              className="flex items-center bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <FaArrowUp className="mr-2" />
              Nâng cấp
            </button>
            <button
              onClick={handleGoHome}
              className="flex items-center bg-gray-600 text-white px-5 py-2 rounded-md hover:bg-gray-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
            >
              <FaHome className="mr-2" />
              Trang chủ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryOverlay;
