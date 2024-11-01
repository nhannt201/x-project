// src/components/editors/TableEditor.tsx

import React, { useState, useEffect, useCallback } from "react";
import {
  ComponentType,
  CellData,
  ToggleableFormattingStyle,
  CellFormatting,
} from "@/types/layout";
import { FiBold, FiItalic, FiUnderline, FiSlash } from "react-icons/fi";
import {
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiArrowUp,
  FiArrowDown,
} from "react-icons/fi";
import debounce from "lodash/debounce";

type TableEditorProps = {
  component: ComponentType;
  editComponent: (newProps: Partial<ComponentType>) => void;
};

const TableEditor: React.FC<TableEditorProps> = ({
  component,
  editComponent,
}) => {
  const {
    tableName = "",
    tableData = [],
    tableBorderColor = "#000000",
    tableBorderThickness = 1,
    tableAlign = "left",
  } = component;

  const [selectedCell, setSelectedCell] = useState<{
    rowIndex: number;
    colIndex: number;
  } | null>(null);

  useEffect(() => {
    if (tableData.length === 0) {
      const initialData: CellData[][] = Array.from({ length: 2 }, () =>
        Array.from({ length: 2 }, () => ({
          content: "",
          formatting: {
            bold: false,
            italic: false,
            underline: false,
            lineThrough: false,
            textColor: "#000000",
            backgroundColor: "#ffffff",
            fontSize: 14,
            textAlign: "left",
            verticalAlign: "middle",
          },
        })),
      );
      editComponent({ tableData: initialData });
    }
  }, [editComponent, tableData.length]);

  const handleTableNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    editComponent({ tableName: value });
  };

  const handleCellContentChange = (
    rowIndex: number,
    colIndex: number,
    content: string,
  ) => {
    const newData = tableData.map((row, rIdx) =>
      row.map((cell, cIdx) =>
        rIdx === rowIndex && cIdx === colIndex ? { ...cell, content } : cell,
      ),
    );
    editComponent({ tableData: newData });
  };

  const handleCellFormatting = (formatting: Partial<CellFormatting>) => {
    if (!selectedCell) return;
    const { rowIndex, colIndex } = selectedCell;
    const newData = tableData.map((row, rIdx) =>
      row.map((cell, cIdx) =>
        rIdx === rowIndex && cIdx === colIndex
          ? { ...cell, formatting: { ...cell.formatting, ...formatting } }
          : cell,
      ),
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
    const currentFormatting = cell.formatting;
    const updatedFormatting: Partial<CellFormatting> = {};

    updatedFormatting[style] = !currentFormatting[style];

    handleCellFormatting(updatedFormatting);
  };

  const debouncedHandleColorChange = useCallback(
    debounce((colorType: "textColor" | "backgroundColor", color: string) => {
      handleCellFormatting({ [colorType]: color });
    }, 200),
    [handleCellFormatting],
  );

  const debouncedHandleTableBorderColorChange = useCallback(
    debounce((color: string) => {
      editComponent({ tableBorderColor: color });
    }, 200),
    [editComponent],
  );

  const handleColorChange = (
    colorType: "textColor" | "backgroundColor",
    color: string,
  ) => {
    debouncedHandleColorChange(colorType, color);
  };

  const handleTableBorderColorChange = (color: string) => {
    debouncedHandleTableBorderColorChange(color);
  };

  const handleFontSizeChange = (size: number) => {
    handleCellFormatting({ fontSize: size });
  };

  const handleTableBorderThicknessChange = (thickness: number) => {
    editComponent({ tableBorderThickness: thickness });
  };

  const handleTableAlignChange = (align: "left" | "center" | "right") => {
    editComponent({ tableAlign: align });
  };

  const handleTextAlignChange = (align: "left" | "center" | "right") => {
    handleCellFormatting({ textAlign: align });
  };

  const handleVerticalAlignChange = (align: "top" | "middle" | "bottom") => {
    handleCellFormatting({ verticalAlign: align });
  };

  useEffect(() => {
    return () => {
      debouncedHandleColorChange.cancel();
      debouncedHandleTableBorderColorChange.cancel();
    };
  }, [debouncedHandleColorChange, debouncedHandleTableBorderColorChange]);

  const adjustTableSize = (newNumRows: number, newNumCols: number) => {
    const updatedTableData: CellData[][] = Array.from(
      { length: newNumRows },
      (_, rowIdx) =>
        Array.from(
          { length: newNumCols },
          (_, colIdx) =>
            tableData[rowIdx]?.[colIdx] || {
              content: "",
              formatting: {
                bold: false,
                italic: false,
                underline: false,
                lineThrough: false,
                textColor: "#000000",
                backgroundColor: "#ffffff",
                fontSize: 14,
                textAlign: "left",
                verticalAlign: "middle",
              },
            },
        ),
    );

    editComponent({ tableData: updatedTableData });
  };

  const getVerticalAlign = (verticalAlign: "top" | "middle" | "bottom") => {
    switch (verticalAlign) {
      case "top":
        return "top";
      case "middle":
        return "middle";
      case "bottom":
        return "bottom";
      default:
        return "middle";
    }
  };

  const getTextAlign = (textAlign: "left" | "center" | "right") => {
    switch (textAlign) {
      case "left":
        return "left";
      case "center":
        return "center";
      case "right":
        return "right";
      default:
        return "left";
    }
  };

  return (
    <div className="p-4 h-full w-full flex flex-col">
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Tên Bảng:</label>
        <input
          type="text"
          value={tableName}
          onChange={handleTableNameChange}
          className="border p-2 w-full rounded"
          placeholder="Nhập tên bảng"
        />
      </div>

      <div className="mb-4 flex items-center gap-2">
        <label className="block text-sm font-medium mb-1">
          Căn Chỉnh Bảng:
        </label>
        <button
          type="button"
          className={`px-2 py-1 border rounded ${
            tableAlign === "left" ? "bg-gray-200" : ""
          }`}
          onClick={() => handleTableAlignChange("left")}
          title="Căn trái"
        >
          <FiAlignLeft />
        </button>
        <button
          type="button"
          className={`px-2 py-1 border rounded ${
            tableAlign === "center" ? "bg-gray-200" : ""
          }`}
          onClick={() => handleTableAlignChange("center")}
          title="Căn giữa"
        >
          <FiAlignCenter />
        </button>
        <button
          type="button"
          className={`px-2 py-1 border rounded ${
            tableAlign === "right" ? "bg-gray-200" : ""
          }`}
          onClick={() => handleTableAlignChange("right")}
          title="Căn phải"
        >
          <FiAlignRight />
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Số Hàng:</label>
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
          <label className="block text-sm font-medium mb-1">Số Cột:</label>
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
        <div>
          <label className="block text-sm font-medium mb-1">
            Màu Viền Bảng:
          </label>
          <input
            type="color"
            value={tableBorderColor}
            onChange={(e) => handleTableBorderColorChange(e.target.value)}
            className="border p-1 rounded w-12 h-12"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Độ Dày Viền:</label>
          <input
            type="number"
            value={tableBorderThickness}
            onChange={(e) =>
              handleTableBorderThicknessChange(parseInt(e.target.value) || 1)
            }
            className="border p-2 w-20 rounded"
            min={1}
            max={10}
          />
        </div>
      </div>

      {selectedCell && (
        <div className="mb-4 p-2 border rounded flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={`px-2 py-1 border rounded ${
              tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting
                .bold
                ? "bg-gray-200"
                : ""
            }`}
            onClick={() => toggleFormatting("bold")}
            title="In đậm"
          >
            <FiBold />
          </button>
          <button
            type="button"
            className={`px-2 py-1 border rounded ${
              tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting
                .italic
                ? "bg-gray-200"
                : ""
            }`}
            onClick={() => toggleFormatting("italic")}
            title="In nghiêng"
          >
            <FiItalic />
          </button>
          <button
            type="button"
            className={`px-2 py-1 border rounded ${
              tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting
                .underline
                ? "bg-gray-200"
                : ""
            }`}
            onClick={() => toggleFormatting("underline")}
            title="Gạch dưới"
          >
            <FiUnderline />
          </button>
          <button
            type="button"
            className={`px-2 py-1 border rounded ${
              tableData[selectedCell.rowIndex][selectedCell.colIndex].formatting
                .lineThrough
                ? "bg-gray-200"
                : ""
            }`}
            onClick={() => toggleFormatting("lineThrough")}
            title="Gạch ngang"
          >
            <FiSlash />
          </button>

          <div className="flex items-center">
            <label className="text-sm mr-2">Căn Chỉnh Ngang:</label>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.textAlign === "left"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleTextAlignChange("left")}
              title="Căn trái"
            >
              <FiAlignLeft />
            </button>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.textAlign === "center"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleTextAlignChange("center")}
              title="Căn giữa"
            >
              <FiAlignCenter />
            </button>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.textAlign === "right"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleTextAlignChange("right")}
              title="Căn phải"
            >
              <FiAlignRight />
            </button>
          </div>

          <div className="flex items-center">
            <label className="text-sm mr-2">Căn Chỉnh Dọc:</label>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.verticalAlign === "top"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleVerticalAlignChange("top")}
              title="Căn trên"
            >
              <FiArrowUp />
            </button>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.verticalAlign === "middle"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleVerticalAlignChange("middle")}
              title="Căn giữa"
            >
              <FiAlignCenter />
            </button>
            <button
              type="button"
              className={`px-2 py-1 border rounded ${
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.verticalAlign === "bottom"
                  ? "bg-gray-200"
                  : ""
              }`}
              onClick={() => handleVerticalAlignChange("bottom")}
              title="Căn dưới"
            >
              <FiArrowDown />
            </button>
          </div>

          <div className="flex items-center">
            <label className="text-sm mr-2">Cỡ Chữ:</label>
            <input
              type="number"
              min={8}
              max={72}
              value={
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.fontSize || ""
              }
              onChange={(e) =>
                handleFontSizeChange(parseInt(e.target.value) || 14)
              }
              className="border p-1 w-16 rounded"
            />
          </div>

          <div className="flex items-center">
            <label className="text-sm mr-2">Màu Chữ:</label>
            <input
              type="color"
              value={
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.textColor || "#000000"
              }
              onChange={(e) => handleColorChange("textColor", e.target.value)}
              className="border p-1 rounded"
            />
          </div>

          <div className="flex items-center">
            <label className="text-sm mr-2">Màu Nền:</label>
            <input
              type="color"
              value={
                tableData[selectedCell.rowIndex][selectedCell.colIndex]
                  .formatting.backgroundColor || "#ffffff"
              }
              onChange={(e) =>
                handleColorChange("backgroundColor", e.target.value)
              }
              className="border p-1 rounded"
            />
          </div>
        </div>
      )}

      <div
        className="overflow-auto flex-1" // Allow the table container to grow and enable scrolling
        style={{
          textAlign: tableAlign,
          maxHeight: "500px", // Set a maximum height for the table container
        }}
      >
        <table
          className="table-fixed border-collapse w-full"
          style={{
            border: `${tableBorderThickness}px solid ${tableBorderColor}`,
            margin: tableAlign === "center" ? "0 auto" : undefined,
            width: "100%",
          }}
        >
          <tbody>
            {tableData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, colIndex) => (
                  <td
                    key={colIndex}
                    className={`border relative ${
                      selectedCell?.rowIndex === rowIndex &&
                      selectedCell?.colIndex === colIndex
                        ? "bg-blue-100"
                        : ""
                    }`}
                    style={{
                      border: `${tableBorderThickness}px solid ${tableBorderColor}`,
                      backgroundColor:
                        cell.formatting.backgroundColor || "transparent",
                      textAlign: getTextAlign(cell.formatting.textAlign),
                      verticalAlign: getVerticalAlign(
                        cell.formatting.verticalAlign,
                      ),
                      padding: "4px",
                      width: `${100 / (tableData[0]?.length || 1)}%`,
                      position: "relative",
                      minHeight: "50px", // Ensure a minimum height for better visibility
                      // Remove height: "100%" to allow cells to expand naturally
                    }}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                  >
                    <textarea
                      value={cell.content}
                      onChange={(e) =>
                        handleCellContentChange(
                          rowIndex,
                          colIndex,
                          e.target.value,
                        )
                      }
                      className="border-none focus:outline-none resize-none bg-transparent w-full h-full"
                      style={{
                        color: cell.formatting.textColor || "#000000",
                        fontWeight: cell.formatting.bold ? "bold" : "normal",
                        fontStyle: cell.formatting.italic ? "italic" : "normal",
                        textDecoration: `
                          ${cell.formatting.underline ? "underline" : ""}
                          ${cell.formatting.lineThrough ? "line-through" : ""}
                        `,
                        fontSize: cell.formatting.fontSize
                          ? `${cell.formatting.fontSize}px`
                          : undefined,
                        textAlign: cell.formatting.textAlign,
                        // Remove height and width constraints to allow natural growth
                        boxSizing: "border-box",
                        padding: "2px",
                        minHeight: "50px",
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
  );
};

export default TableEditor;
