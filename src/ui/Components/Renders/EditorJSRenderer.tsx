// src/components/EditorJSRenderer.tsx

import React, { useState } from "react";
import DOMPurify from "dompurify";
import { OutputData } from "@editorjs/editorjs";
import { RenderComponentProps } from "@/types/editor";
import { defaultDataEditorJS } from "@/utils/constant";

interface ListItem {
  text?: string; // Hỗ trợ 'text' cho kiểu dữ liệu 1
  content?: string; // Hỗ trợ 'content' cho kiểu dữ liệu 2
  checked?: boolean; // Hỗ trợ 'checked' trực tiếp cho kiểu dữ liệu 1
  meta?: {
    checked?: boolean; // Hỗ trợ 'meta.checked' cho kiểu dữ liệu 2
  };
  items?: ListItem[];
}

const EditorJSRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const typedData = data as OutputData;
  // Sử dụng dữ liệu mặc định nếu blocks trống
  const blocksToRender =
    typedData.blocks && typedData.blocks.length > 0
      ? typedData.blocks
      : defaultDataEditorJS.blocks;

  // Hàm lấy nội dung text từ item
  const getItemText = (item: ListItem): string => {
    return item.text || item.content || "";
  };

  // Hàm lấy trạng thái checked từ item
  const getItemChecked = (item: ListItem): boolean => {
    return item.checked !== undefined
      ? item.checked
      : item.meta?.checked || false;
  };

  // Hàm render danh sách
  const renderList = (items: ListItem[], style: string) => {
    // Kiểm tra kiểu danh sách
    if (style === "checklist") {
      return (
        <ul key={Math.random()} className="list-none my-2">
          {items.map((item, idx) => (
            <ChecklistItemComponent key={idx} item={item} />
          ))}
        </ul>
      );
    } else {
      const ListTag = style === "ordered" ? "ol" : "ul";
      const listStyle = style === "ordered" ? "decimal" : "disc";

      return (
        <ListTag
          key={Math.random()}
          className={`list-${listStyle} list-inside my-2`}
        >
          {items.map((item, idx) => (
            <li key={idx} className="text-base">
              <span
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(getItemText(item)),
                }}
              />
              {item.items &&
                item.items.length > 0 &&
                renderList(item.items, style)}
            </li>
          ))}
        </ListTag>
      );
    }
  };

  // Component riêng cho Checklist Item
  const ChecklistItemComponent: React.FC<{ item: ListItem }> = ({ item }) => {
    const [checked, setChecked] = useState<boolean>(getItemChecked(item));

    const handleCheckboxChange = () => {
      setChecked(!checked);
      // Bạn có thể thêm logic để cập nhật nguồn dữ liệu ở đây nếu cần
    };

    return (
      <li className="flex items-center mb-2">
        <input
          type="checkbox"
          checked={checked}
          onChange={handleCheckboxChange}
          className="mr-2"
        />
        <span
          className={checked ? "line-through text-gray-500" : ""}
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(getItemText(item)),
          }}
        />
        {item.items &&
          item.items.length > 0 &&
          renderList(item.items, "checklist")}
      </li>
    );
  };

  // Component riêng cho Warning Block
  const WarningBlock: React.FC<{ title: string; message: string }> = ({
    title,
    message,
  }) => {
    return (
      <div className="border-l-4 border-yellow-500 bg-yellow-100 p-4 my-4">
        <h4 className="font-bold text-yellow-700 mb-2">
          {DOMPurify.sanitize(title)}
        </h4>
        <p
          className="text-yellow-700"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(message) }}
        />
      </div>
    );
  };

  // Hàm render các block
  const renderBlock = (block: OutputData["blocks"][0], index: number) => {
    switch (block.type) {
      case "header": {
        const { level, text, alignment } = block.data;

        // Giới hạn level từ 1 đến 6
        const headerLevel = Math.min(Math.max(level, 1), 6);
        const Tag = `h${headerLevel}` as keyof JSX.IntrinsicElements;

        // Định nghĩa kích thước chữ dựa trên cấp độ tiêu đề
        const textSizeMap: { [key: number]: string } = {
          1: "5xl",
          2: "4xl",
          3: "3xl",
          4: "2xl",
          5: "xl",
          6: "lg",
        };

        const textSize = textSizeMap[headerLevel] || "2xl";

        // Xử lý thuộc tính alignment
        const validAlignments = ["left", "center", "right", "justify"];
        const align = validAlignments.includes(alignment) ? alignment : "left";

        // Map alignment sang các lớp Tailwind CSS
        const alignmentClassMap: { [key: string]: string } = {
          left: "text-left",
          center: "text-center",
          right: "text-right",
          justify: "text-justify",
        };

        const alignmentClass = alignmentClassMap[align] || "text-left";

        return (
          <Tag
            key={index}
            className={`text-${textSize} font-bold my-4 ${alignmentClass}`}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
          />
        );
      }
      case "paragraph": {
        const { text, alignment } = block.data;
        // Mặc định alignment là "left" nếu không có
        const validAlignments = ["left", "center", "right", "justify"];
        const align = validAlignments.includes(alignment) ? alignment : "left";

        // Map alignment sang các lớp Tailwind CSS
        const alignmentClassMap: { [key: string]: string } = {
          left: "text-left",
          center: "text-center",
          right: "text-right",
          justify: "text-justify",
        };

        const alignmentClass = alignmentClassMap[align] || "text-left";

        return (
          <p
            key={index}
            className={`my-2 text-base ${alignmentClass}`}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
          />
        );
      }
      case "list": {
        const { items, style } = block.data;
        // Kiểm tra xem items có phải là đối tượng với 'text' hoặc 'content' hay không
        if (
          typeof items[0] === "object" &&
          ((items[0] as ListItem).text || (items[0] as ListItem).content)
        ) {
          return renderList(items as ListItem[], style);
        } else {
          // Fallback cho các danh sách với items là chuỗi
          const ListTag = style === "ordered" ? "ol" : "ul";
          const listStyle = style === "ordered" ? "decimal" : "disc";
          return (
            <ListTag
              key={index}
              className={`list-${listStyle} list-inside my-2`}
            >
              {items.map((item: string, idx: number) => (
                <li
                  key={idx}
                  className="text-base"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                />
              ))}
            </ListTag>
          );
        }
      }
      case "quote": {
        const { text, caption, alignment } = block.data;
        const validAlignments = ["left", "center", "right", "justify"];
        const align = validAlignments.includes(alignment) ? alignment : "left";

        const alignmentClassMap: { [key: string]: string } = {
          left: "text-left",
          center: "text-center",
          right: "text-right",
          justify: "text-justify",
        };

        const alignmentClass = alignmentClassMap[align] || "text-left";

        return (
          <blockquote
            key={index}
            className={`border-l-4 border-gray-300 pl-4 italic my-4 ${alignmentClass}`}
          >
            <span
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
            />
            {caption && (
              <cite className="not-italic">
                — {DOMPurify.sanitize(caption)}
              </cite>
            )}
          </blockquote>
        );
      }
      case "delimiter":
        return <hr key={index} className="my-4 border-gray-300" />;
      case "checklist":
      case "list": {
        // Hỗ trợ cả 'checklist' và 'list' với style 'checklist'
        const { items, style } = block.data as {
          items: ListItem[];
          style: string;
        };
        if (style === "checklist") {
          return (
            <ul key={index} className="list-none my-2">
              {items.map((item: ListItem, idx: number) => (
                <ChecklistItemComponent key={idx} item={item} />
              ))}
            </ul>
          );
        } else {
          // Xử lý list thông thường
          return renderList(items, style);
        }
      }
      case "code": {
        const { code } = block.data;
        return (
          <pre
            key={index}
            className="bg-gray-800 text-green-400 p-4 rounded my-4 overflow-auto"
          >
            <code>{code}</code>
          </pre>
        );
      }
      case "table": {
        const { content } = block.data;
        return (
          <div key={index} className="overflow-auto my-4">
            <table className="min-w-full table-auto border-collapse">
              <tbody>
                {content.map((row: string[], rowIndex: number) => (
                  <tr key={rowIndex}>
                    {row.map((cell: string, cellIndex: number) => (
                      <td
                        key={cellIndex}
                        className="border px-4 py-2"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(cell),
                        }}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case "warning": {
        // Xử lý kiểu block 'warning'
        const { title, message } = block.data;
        return <WarningBlock key={index} title={title} message={message} />;
      }
      default:
        return null;
    }
  };

  return (
    <div className="prose mx-auto p-4 w-full h-full">
      {blocksToRender.map((block, index) => renderBlock(block, index))}
    </div>
  );
};

export default EditorJSRenderer;
