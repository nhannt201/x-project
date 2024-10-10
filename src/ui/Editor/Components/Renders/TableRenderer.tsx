// src/components/renderers/TableRenderer.tsx

import React from 'react';
import { ComponentType, CellData } from '@/types/layout';

type TableRendererProps = {
    component: ComponentType;
};

const TableRenderer: React.FC<TableRendererProps> = ({ component }) => {
    const { tableName, tableData = [] } = component;

    return (
        <div>
            {tableName && <h2 className="text-xl font-semibold mb-4">{tableName}</h2>}
            <div className="overflow-auto">
                <table className="table-auto border-collapse border border-gray-400 w-full">
                    <tbody>
                        {tableData.map((row: CellData[], rowIndex: number) => (
                            <tr key={rowIndex}>
                                {row.map((cell: CellData, colIndex: number) => {
                                    const style: React.CSSProperties = {
                                        backgroundColor: cell.formatting?.backgroundColor || 'transparent',
                                        color: cell.formatting?.textColor || '#000000',
                                        fontWeight: cell.formatting?.bold ? 'bold' : 'normal',
                                        fontStyle: cell.formatting?.italic ? 'italic' : 'normal',
                                        textDecorationLine: cell.formatting?.underline ? 'underline' : 'none',
                                        fontSize: cell.formatting?.fontSize
                                            ? `${cell.formatting.fontSize}px`
                                            : undefined,
                                    };
                                    return (
                                        <td
                                            key={colIndex}
                                            className="border border-gray-400 px-2 py-1"
                                            style={style}
                                        >
                                            {cell.content}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TableRenderer;
