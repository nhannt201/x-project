import React, { useRef } from 'react';
import { MdClose } from 'react-icons/md'; // Importing a close icon from react-icons
import ComponentEditor from '../Components/ComponentEditor';
import { ComponentType } from '@/types/layout';


interface PopupProps {
    isPopupOpen: boolean;
    selectedComp: ComponentType | null;
    setIsPopupOpen: (open: boolean) => void;
    setSelectedComponent: (comp: ComponentType | null) => void;
    setComponents: React.Dispatch<React.SetStateAction<ComponentType[]>>;
}

const PopupEditor: React.FC<PopupProps> = ({
    isPopupOpen,
    selectedComp,
    setIsPopupOpen,
    setSelectedComponent,
    setComponents,
}) => {
    const popupRef = useRef<HTMLDivElement>(null);

    if (!isPopupOpen || !selectedComp) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            {/* Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"></div>

            {/* Popup Container */}
            <div
                ref={popupRef}
                className="bg-white rounded-lg shadow-lg z-50 w-full max-w-lg mx-4 sm:mx-0 
                   max-h-[90vh] overflow-y-auto relative transform transition-all 
                   duration-300 ease-in-out"
            >
                {/* Close Button */}
                <button
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 
                     focus:outline-none"
                    onClick={() => {
                        setIsPopupOpen(false);
                        setSelectedComponent(null);
                    }}
                    aria-label="Close Popup"
                >
                    <MdClose size={24} />
                </button>

                {/* Popup Content */}
                <div className="p-6">
                    <h2 className="text-xl font-semibold mb-4">Edit Component</h2>
                    <ComponentEditor
                        component={selectedComp}
                        editComponent={(newProps) => {
                            setComponents((prevComponents) =>
                                prevComponents.map((comp) =>
                                    comp.id === selectedComp.id ? { ...comp, ...newProps } : comp
                                )
                            );
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PopupEditor;
