// src/components/renderers/TableRenderer.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type TableRendererProps = {
    component: ComponentType;
};

const TableRenderer: React.FC<TableRendererProps> = ({ component }) => {
    const { tableName, headers = [], tableData = [] } = component;

    return (
        <div>
            {tableName && <h2 className="text-xl font-semibold mb-4">{tableName}</h2>}
            <div className="overflow-auto">
                <table className="table-auto border-collapse border border-gray-400 w-full">
                    <thead>
                        <tr>
                            {headers.map((header, index) => (
                                <th key={index} className="border border-gray-400 px-2 py-1 bg-gray-100">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {tableData.map((row, rowIndex) => (
                            <tr key={rowIndex} className="hover:bg-gray-50">
                                {row.map((cell, colIndex) => (
                                    <td key={colIndex} className="border border-gray-400 px-2 py-1">
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TableRenderer;
