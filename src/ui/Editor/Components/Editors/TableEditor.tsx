// src/components/editors/TableEditor.tsx

import React, { useState } from 'react';
import { ComponentType } from "@/types/layout";

type TableEditorProps = {
    component: ComponentType;
    editComponent: (newProps: Partial<ComponentType>) => void;
};

const TableEditor: React.FC<TableEditorProps> = ({ component, editComponent }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { headers = [], tableData = [] } = component;

    // Basic info: Table Name
    const [tableName, setTableName] = useState(component.tableName || '');

    const handleTableNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setTableName(value);
        editComponent({ tableName: value });
    };

    // Advanced settings in modal
    const handleHeaderChange = (index: number, value: string) => {
        const newHeaders = [...headers];
        newHeaders[index] = value;
        editComponent({ headers: newHeaders });
    };

    const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
        const newData = [...tableData];
        newData[rowIndex][colIndex] = value;
        editComponent({ tableData: newData });
    };

    const addColumn = () => {
        const newHeaders = [...headers, ''];
        const newData = tableData.map((row) => [...row, '']);
        editComponent({ headers: newHeaders, tableData: newData });
    };

    const addRow = () => {
        const newRow = headers.map(() => '');
        editComponent({ tableData: [...tableData, newRow] });
    };

    const removeColumn = (colIndex: number) => {
        const newHeaders = headers.filter((_, index) => index !== colIndex);
        const newData = tableData.map((row) => row.filter((_, index) => index !== colIndex));
        editComponent({ headers: newHeaders, tableData: newData });
    };

    const removeRow = (rowIndex: number) => {
        const newData = tableData.filter((_, index) => index !== rowIndex);
        editComponent({ tableData: newData });
    };

    return (
        <div>
            {/* Basic Settings */}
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

            {/* Advanced Settings */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="mt-2 p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
                Edit Table Data
            </button>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div
                        className="bg-white rounded-lg overflow-hidden w-full max-w-3xl mx-4"
                        style={{ maxHeight: '90vh' }}
                    >
                        <div className="flex justify-between items-center p-4 border-b">
                            <h2 className="text-xl font-semibold">Edit Table Data</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto" style={{ maxHeight: '80vh' }}>
                            {/* Headers */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Table Headers:</label>
                                <div className="space-y-2">
                                    {headers.map((header, index) => (
                                        <div key={index} className="flex items-center">
                                            <input
                                                type="text"
                                                value={header}
                                                onChange={(e) => handleHeaderChange(index, e.target.value)}
                                                className="border p-2 rounded w-full"
                                                placeholder={`Header ${index + 1}`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeColumn(index)}
                                                className="ml-2 text-red-500 hover:text-red-700"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addColumn}
                                        className="mt-2 p-2 bg-green-500 text-white rounded hover:bg-green-600"
                                    >
                                        Add Column
                                    </button>
                                </div>
                            </div>

                            {/* Table Data */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-2">Table Rows:</label>
                                <div className="space-y-2">
                                    {tableData.map((row, rowIndex) => (
                                        <div key={rowIndex} className="flex items-center">
                                            {row.map((cell, colIndex) => (
                                                <input
                                                    key={colIndex}
                                                    type="text"
                                                    value={cell}
                                                    onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                                                    className="border p-2 rounded mr-2"
                                                    placeholder={`Row ${rowIndex + 1}, Col ${colIndex + 1}`}
                                                />
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => removeRow(rowIndex)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                Remove Row
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addRow}
                                        className="mt-2 p-2 bg-green-500 text-white rounded hover:bg-green-600"
                                    >
                                        Add Row
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end p-4 border-t">
                            <button
                                onClick={() => setIsModalOpen(false)}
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
