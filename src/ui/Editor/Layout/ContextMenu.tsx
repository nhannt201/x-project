import { useEffect, useRef, useState } from "react";

// ContextMenu Component
interface ContextMenuProps {
    mouseX: number;
    mouseY: number;
    children: React.ReactNode;
    onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ mouseX, mouseY, children, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);
    const [adjustedPosition, setAdjustedPosition] = useState<{ left: number; top: number }>({ left: mouseX, top: mouseY });

    useEffect(() => {
        const handleResize = () => {
            if (menuRef.current) {
                const rect = menuRef.current.getBoundingClientRect();
                let left = mouseX;
                let top = mouseY;

                if (left + rect.width > window.innerWidth) {
                    left = window.innerWidth - rect.width - 8;
                }

                if (top + rect.height > window.innerHeight) {
                    top = window.innerHeight - rect.height - 8;
                }

                if (left < 0) left = 8;
                if (top < 0) top = 8;

                setAdjustedPosition({ left, top });
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [mouseX, mouseY]);

    // Close the menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    return (
        <div
            ref={menuRef}
            className="fixed z-50"
            style={{ top: adjustedPosition.top, left: adjustedPosition.left }}
        >
            {children}
        </div>
    );
};

export default ContextMenu