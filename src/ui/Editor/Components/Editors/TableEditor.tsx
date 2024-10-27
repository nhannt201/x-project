// src/components/editors/TableEditor.tsx

import React, { useState, useEffect } from 'react';
import { ComponentType, CellData, ToggleableFormattingStyle  } from '@/types/layout';
import { FiBold, FiItalic, FiUnderline } from 'react-icons/fi';

type TableEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const TableEditor: React.FC<TableEditorProps> = ({ component, editComponent }) => {
    const { tableName = '', tableData = [] } = component;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<{ rowIndex: number; colIndex: number } | null>(null);

    // Initialize table data if empty
    useEffect(() => {
        if (tableData.length === 0) {
            const initialData: CellData[][] = Array.from({ length: 2 }, () =>
                Array.from({ length: 2 }, () => ({
                    content: '',
                    formatting: {
                        bold: false,
                        italic: false,
                        underline: false,
                        textColor: '#000000',
                        backgroundColor: '#ffffff',
                        fontSize: 14,
                    },
                }))
            );
            editComponent({ tableData: initialData });
        }
    }, [editComponent, tableData.length]);

    const handleTableNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        editComponent({ tableName: value });
    };

    const handleCellContentChange = (rowIndex: number, colIndex: number, content: string) => {
        const newData = tableData.map((row, rIdx) =>
            row.map((cell, cIdx) =>
                rIdx === rowIndex && cIdx === colIndex ? { ...cell, content } : cell
            )
        );
        editComponent({ tableData: newData });
    };

    const handleCellFormatting = (formatting: Partial<CellData['formatting']>) => {
        if (!selectedCell) return;
        const { rowIndex, colIndex } = selectedCell;
        const newData = tableData.map((row, rIdx) =>
            row.map((cell, cIdx) =>
                rIdx === rowIndex && cIdx === colIndex
                    ? { ...cell, formatting: { ...cell.formatting, ...formatting } }
                    : cell
            )
        );
        editComponent({ tableData: newData });
    };

    const handleCellClick = (rowIndex: number, colIndex: number) => {
        setSelectedCell({ rowIndex, colIndex });
    };

    const toggleFormatting = (style: ToggleableFormattingStyle) => {
        if (!selectedCell) return;
        const { rowIndex, colIndex } = selectedCell;
        const cell = tableData[rowIndex][colIndex];
        const currentFormatting = cell.formatting || {};
        const updatedFormatting: Partial<CellData['formatting']> = {};

        // Toggle the boolean formatting styles
        updatedFormatting[style] = !currentFormatting[style];

        handleCellFormatting(updatedFormatting);
    };

    const handleColorChange = (colorType: 'textColor' | 'backgroundColor', color: string) => {
        handleCellFormatting({ [colorType]: color });
    };

    const handleFontSizeChange = (size: number) => {
        handleCellFormatting({ fontSize: size });
    };

    const adjustTableSize = (newNumRows: number, newNumCols: number) => {
        const updatedTableData: CellData[][] = Array.from({ length: newNumRows }, (_, rowIdx) =>
            Array.from({ length: newNumCols }, (_, colIdx) => tableData[rowIdx]?.[colIdx] || {
                content: '',
                formatting: {
                    bold: false,
                    italic: false,
                    underline: false,
                    textColor: '#000000',
                    backgroundColor: '#ffffff',
                    fontSize: 14,
                },
            })
        );

        editComponent({ tableData: updatedTableData });
    };

    return (
        <div>
            {/* Table Name Input */}
            <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Table Name:</label>
                <input
                    type="text"
                    value={tableName}
                    onChange={handleTableNameChange}
                    className="border p-2 w-full rounded"
                    placeholder="Enter table name"
                />
            </div>

            {/* Edit Table Button */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
            >
                Edit Table
            </button>

            {/* Modal for Table Editing */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    onClick={() => {
                        setSelectedCell(null);
                    }}
                >
                    <div
                        className="bg-white rounded-lg overflow-hidden w-full max-w-4xl mx-4 relative"
                        style={{ maxHeight: '90vh' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-semibold">Edit Table</h2>
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    setSelectedCell(null);
                                }}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto" style={{ maxHeight: '80vh' }}>
                            {/* Table Size Inputs */}
                            <div className="mb-4 flex gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Rows:</label>
                                    <input
                                        type="number"
                                        value={tableData.length}
                                        onChange={(e) => {
                                            const newNumRows = Math.max(1, parseInt(e.target.value) || 1);
                                            adjustTableSize(newNumRows, tableData[0]?.length || 1);
                                        }}
                                        className="border p-2 w-20 rounded"
                                        min={1}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Columns:</label>
                                    <input
                                        type="number"
                                        value={tableData[0]?.length || 0}
                                        onChange={(e) => {
                                            const newNumCols = Math.max(1, parseInt(e.target.value) || 1);
                                            adjustTableSize(tableData.length, newNumCols);
                                        }}
                                        className="border p-2 w-20 rounded"
                                        min={1}
                                    />
                                </div>
                            </div>

                            {/* Formatting Toolbar */}
                            {selectedCell && (
                                <div className="mb-4 p-2 border rounded flex items-center gap-2">
                                    <button
                                        type="button"
                                        className={`px-2 py-1 border rounded ${
                                            tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting.bold
                                                ? 'bg-gray-200'
                                                : ''
                                        }`}
                                        onClick={() => toggleFormatting('bold')}
                                    >
                                        <FiBold />
                                    </button>
                                    <button
                                        type="button"
                                        className={`px-2 py-1 border rounded ${
                                            tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting.italic
                                                ? 'bg-gray-200'
                                                : ''
                                        }`}
                                        onClick={() => toggleFormatting('italic')}
                                    >
                                        <FiItalic />
                                    </button>
                                    <button
                                        type="button"
                                        className={`px-2 py-1 border rounded ${
                                            tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting.underline
                                                ? 'bg-gray-200'
                                                : ''
                                        }`}
                                        onClick={() => toggleFormatting('underline')}
                                    >
                                        <FiUnderline />
                                    </button>
                                    <div>
                                        <label className="text-sm mr-2">Font Size:</label>
                                        <input
                                            type="number"
                                            min={8}
                                            max={72}
                                            value={
                                                tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting.fontSize || ''
                                            }
                                            onChange={(e) =>
                                                handleFontSizeChange(parseInt(e.target.value) || 14)
                                            }
                                            className="border p-1 w-16 rounded"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm mr-2">Text Color:</label>
                                        <input
                                            type="color"
                                            value={
                                                tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting.textColor ||
                                                '#000000'
                                            }
                                            onChange={(e) => handleColorChange('textColor', e.target.value)}
                                            className="border p-1 rounded"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm mr-2">Background Color:</label>
                                        <input
                                            type="color"
                                            value={
                                                tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting
                                                    .backgroundColor || '#ffffff'
                                            }
                                            onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                                            className="border p-1 rounded"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Table Display */}
                            <div className="overflow-auto">
                                <table className="table-auto border-collapse border border-gray-400 w-full">
                                    <tbody>
                                    {tableData.map((row, rowIndex) => (
                                        <tr key={rowIndex}>
                                            {row.map((cell, colIndex) => (
                                                <td
                                                    key={colIndex}
                                                    className={`border border-gray-400 p-2 relative ${
                                                        selectedCell?.rowIndex === rowIndex &&
                                                        selectedCell?.colIndex === colIndex
                                                            ? 'bg-blue-100'
                                                            : ''
                                                    }`}
                                                    style={{
                                                        backgroundColor:
                                                            cell.formatting.backgroundColor || 'transparent',
                                                    }}
                                                    onClick={() => handleCellClick(rowIndex, colIndex)}
                                                >
                                                        <textarea
                                                            value={cell.content}
                                                            onChange={(e) =>
                                                                handleCellContentChange(
                                                                    rowIndex,
                                                                    colIndex,
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="w-full h-full border-none focus:outline-none resize-none bg-transparent"
                                                            style={{
                                                                color: cell.formatting.textColor || '#000000',
                                                                fontWeight: cell.formatting.bold ? 'bold' : 'normal',
                                                                fontStyle: cell.formatting.italic ? 'italic' : 'normal',
                                                                textDecorationLine: cell.formatting.underline
                                                                    ? 'underline'
                                                                    : 'none',
                                                                fontSize: cell.formatting.fontSize
                                                                    ? `${cell.formatting.fontSize}px`
                                                                    : undefined,
                                                            }}
                                                        />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div className="flex justify-end p-4 border-t">
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    setSelectedCell(null);
                                }}
                                className="p-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
                    )}
                </div>
            );
            };

            export default TableEditor;
