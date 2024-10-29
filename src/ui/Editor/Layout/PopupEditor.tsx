import React, { useEffect, useRef, useState } from "react";
import { MdClose } from "react-icons/md";
import ComponentEditor from "../Components/ComponentEditor";
import { ComponentType } from "@/types/layout";
import ComponentRenderer from "@/ui/Editor/Components/ComponentRenderer";

interface PopupProps {
  isPopupOpen: boolean;
  selectedComp: ComponentType | undefined;
  setSelectedComponent: (id: number | null) => void;
  setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
  containerWidth: number;
}

const Popup: React.FC<PopupProps> = ({
  isPopupOpen,
  selectedComp,
  setSelectedComponent,
  setComponents,
  containerWidth,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [selectedCompTemp, setComponentTemp] = useState<
    ComponentType | undefined
  >(selectedComp);

  // Đóng popup khi click bên ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setSelectedComponent(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setSelectedComponent]);

  // Cập nhật selectedCompTemp khi selectedComp thay đổi
  useEffect(() => {
    setComponentTemp(selectedComp);
  }, [selectedComp]);

  if (!isPopupOpen || !selectedCompTemp) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 ">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"></div>

      {/* Popup Container */}
      <div
        ref={popupRef}
        className="bg-white rounded-lg shadow-lg z-50 w-full max-w-5xl mx-4 sm:mx-0 max-h-[90vh] overflow-hidden relative transform transition-all duration-300 ease-in-out"
      >
        {/* Header with Close Button, fixed/sticky */}
        <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Chỉnh sửa thành phần</h2>
          <button
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
            onClick={() => setSelectedComponent(null)}
            aria-label="Đóng cửa sổ sửa"
          >
            <MdClose size={24} />
          </button>
        </div>

        {/* Chia làm 2 cột: Bên trái và bên phải */}
        <div className="flex flex-row gap-5 p-6 border-t border-gray-200 pr-3 min-h-[70vh]">
          <div className="flex-1 overflow-y-auto border border-gray-300">
            {/* Nội dung phía bên trái với scroll và max-height */}
            <ComponentRenderer
              component={selectedCompTemp}
              isEditPopup={true}
              containerWidth={containerWidth}
            />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden pr-3 ">
            {/* Popup Content phía bên phải */}
            <ComponentEditor
              component={selectedCompTemp}
              editComponent={(newProps) => {
                if (selectedCompTemp) {
                  setComponentTemp({ ...selectedCompTemp, ...newProps });
                }
              }}
            />
          </div>
        </div>

        {/* Nút Cập nhật, không cuộn theo, nằm dưới cùng */}
        <div className="p-4 border-t border-gray-200 flex justify-end bg-white">
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 focus:outline-none"
            onClick={() => {
              if (selectedCompTemp) {
                setComponents((prevComponents) =>
                  prevComponents.map((comp) =>
                    comp.id === selectedCompTemp.id
                      ? { ...comp, ...selectedCompTemp }
                      : comp,
                  ),
                );
                setSelectedComponent(null);
              }
            }}
          >
            Cập nhật
          </button>
        </div>
      </div>
    </div>
  );
};

export default Popup;
