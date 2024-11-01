import React from "react";
import { ComponentType, CellData } from "@/types/layout";

type TableRendererProps = {
  component: ComponentType;
};

const TableRenderer: React.FC<TableRendererProps> = ({ component }) => {
  const {
    tableName,
    tableData = [],
    tableBorderColor = "#000000",
    tableBorderThickness = 1,
    tableAlign = "left",
  } = component;

  return (
    <div className="p-4 h-full w-full">
      {tableName && <h2 className="text-xl font-semibold mb-4">{tableName}</h2>}

      <div
        className="overflow-auto h-full w-full"
        style={{
          textAlign: tableAlign,
          margin: tableAlign === "center" ? "0 auto" : undefined,
          height: "100%",
          width: "100%",
        }}
      >
        <table
          className="table-auto border-collapse w-full h-full"
          style={{
            border: `${tableBorderThickness}px solid ${tableBorderColor}`,
            height: "100%",
            width: "100%",
          }}
        >
          <tbody>
            {tableData.map((row: CellData[], rowIndex: number) => (
              <tr key={rowIndex}>
                {row.map((cell: CellData, colIndex: number) => {
                  const {
                    content = "",
                    formatting: {
                      backgroundColor = "transparent",
                      textColor = "#000000",
                      bold = false,
                      italic = false,
                      underline = false,
                      lineThrough = false,
                      fontSize = 14,
                      textAlign = "left",
                      verticalAlign = "middle",
                    },
                  } = cell;

                  let textDecoration = "";
                  if (underline) textDecoration += " underline";
                  if (lineThrough) textDecoration += " line-through";

                  const style: React.CSSProperties = {
                    backgroundColor,
                    color: textColor,
                    fontWeight: bold ? "bold" : "normal",
                    fontStyle: italic ? "italic" : "normal",
                    textDecoration: textDecoration.trim(),
                    fontSize: `${fontSize}px`,
                    border: `${tableBorderThickness}px solid ${tableBorderColor}`,
                    padding: "0.5rem",
                    textAlign: textAlign,
                    verticalAlign: verticalAlign,
                    minHeight: "50px",
                    height: "100%",
                    width: "100%",
                    boxSizing: "border-box",
                  };

                  return (
                    <td key={colIndex} style={style}>
                      {content}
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
