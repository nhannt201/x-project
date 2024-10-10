'use client';

import React, { useState, useEffect, useRef } from 'react';
import { GetServerSideProps } from 'next';
import { WidthProvider, Responsive, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { FaCopy, FaTrash, FaPaste } from 'react-icons/fa';
import { IconContext } from 'react-icons';
import "tailwindcss/tailwind.css";

const ResponsiveReactGridLayout = WidthProvider(Responsive);

interface GridItem {
    id: string;
    content: string;
}

export default function Home() {
    const [layout, setLayout] = useState<Layout[]>([
        { i: '1', x: 0, y: 0, w: 2, h: 2 },
        { i: '2', x: 2, y: 0, w: 2, h: 2 },
        { i: '3', x: 4, y: 0, w: 2, h: 2 },
    ]);

    const [items, setItems] = useState<GridItem[]>([
        { id: '1', content: 'Item 1' },
        { id: '2', content: 'Item 2' },
        { id: '3', content: 'Item 3' },
    ]);

    const [copiedItem, setCopiedItem] = useState<GridItem | null>(null);
    const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
    const [contextMenuPosition, setContextMenuPosition] = useState<{ x: number; y: number } | null>(null);
    const [selectedItem, setSelectedItem] = useState<string | null>(null);

    const contextMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (contextMenuRef.current && !contextMenuRef.current.contains(event.target as Node)) {
                setContextMenuVisible(false);
                setSelectedItem(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleDelete = (id: string) => {
        setItems(items.filter(item => item.id !== id));
        setLayout(layout.filter(l => l.i !== id));
        setSelectedItem(null);
    };

    const handleCopy = (item: GridItem) => {
        setCopiedItem(item);
    };

    const handlePaste = (x: number = 0, y: number = 0) => {
        if (copiedItem) {
            const newItemId = (items.length + 1).toString();
            const newItem = { ...copiedItem, id: newItemId };
            const lastLayout = layout.length > 0 ? layout[layout.length - 1] : { x: 0, y: 0, w: 2, h: 2 };
            const newX = (lastLayout.x + 1) % 12;
            const newY = lastLayout.y + (newX === 0 ? 1 : 0);

            setItems([...items, newItem]);
            setLayout([...layout, { i: newItemId, x: x || newX, y: y || newY, w: 2, h: 2 }]);
        }
    };

    const handleContextMenu = (event: React.MouseEvent, itemId: string) => {
        event.preventDefault();
        setSelectedItem(itemId);
        setContextMenuPosition({ x: event.clientX, y: event.clientY });
        setContextMenuVisible(true);
    };

    const handleLayoutContextMenu = (event: React.MouseEvent) => {
        event.preventDefault();
        setContextMenuPosition({ x: event.clientX, y: event.clientY });
        setContextMenuVisible(true);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
        if (selectedItem && (event.key === 'Delete' || event.key === 'Backspace')) {
            handleDelete(selectedItem);
            setContextMenuVisible(false);
        }
        switch (event.key) {
            case 'c':
                if ((event.ctrlKey || event.metaKey) && selectedItem) {
                    const item = items.find(item => item.id === selectedItem);
                    if (item) handleCopy(item);
                }
                break;
            case 'v':
                if (event.ctrlKey || event.metaKey) {
                    handlePaste();
                }
                break;
            default:
                break;
        }
    };

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedItem, copiedItem]);

    return (
        <div className="p-4" onContextMenu={handleLayoutContextMenu}>
            <h1 className="text-2xl font-bold mb-4">React Grid Layout - Copy, Paste, Delete Example</h1>
            <button
                onClick={handlePaste}
                className="mb-4 p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                disabled={!copiedItem}
            >
                Paste Item
            </button>
            <ResponsiveReactGridLayout
                className="layout"
                layouts={{ lg: layout }}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
                rowHeight={100}
                isResizable={true}
                resizeHandles={['se', 'sw', 'ne', 'nw']}
                onLayoutChange={(newLayout) => setLayout(newLayout)}
            >
                {items.map(item => (
                    <div
                        key={item.id}
                        className={`bg-gray-200 p-4 rounded shadow-md transition-all duration-300 ${selectedItem === item.id ? 'ring-4 ring-blue-500 scale-105' : 'hover:ring-2 hover:ring-blue-300'}`}
                        onContextMenu={(event) => handleContextMenu(event, item.id)}
                        onClick={() => setSelectedItem(item.id)}
                    >
                        <div className="flex justify-between items-center">
                            <span>{item.content}</span>
                            <div className="flex space-x-2">
                                <IconContext.Provider value={{ className: "text-gray-700 cursor-pointer" }}>
                                    <FaCopy onClick={(e) => { e.stopPropagation(); handleCopy(item); }} />
                                    <FaTrash onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} />
                                </IconContext.Provider>
                            </div>
                        </div>
                    </div>
                ))}
            </ResponsiveReactGridLayout>
            {contextMenuVisible && contextMenuPosition && (
                <div
                    ref={contextMenuRef}
                    className="absolute bg-white border border-gray-300 rounded shadow-md z-50"
                    style={{ top: contextMenuPosition.y, left: contextMenuPosition.x }}
                >
                    <ul className="p-2">
                        <li
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                if (selectedItem) handleCopy(items.find(item => item.id === selectedItem)!);
                                setContextMenuVisible(false);
                            }}
                        >
                            Copy
                        </li>
                        <li
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                if (selectedItem) handleDelete(selectedItem);
                                setContextMenuVisible(false);
                            }}
                        >
                            Delete
                        </li>
                        <li
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                if (contextMenuPosition) {
                                    const { x, y } = contextMenuPosition;
                                    handlePaste(x, y);
                                }
                                setContextMenuVisible(false);
                            }}
                        >
                            Paste
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
}