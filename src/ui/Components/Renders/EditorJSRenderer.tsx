// src/components/EditorJSRenderer.tsx

import React, { useState } from "react";
import DOMPurify from "dompurify";
import { OutputData } from "@editorjs/editorjs";
import { RenderComponentProps } from "@/types/editor";
import { defaultDataEditorJS } from "@/utils/constant";

// Define interfaces for different block types
interface HeaderBlock {
  type: "header";
  data: {
    text: string;
    level: number;
    alignment?: "left" | "center" | "right" | "justify";
  };
}

interface ParagraphBlock {
  type: "paragraph";
  data: {
    text: string;
    alignment?: "left" | "center" | "right" | "justify";
  };
}

interface ListItem {
  text?: string; // For traditional lists
  content?: string; // For checklists
  checked?: boolean; // Direct checked status
  meta?: {
    checked?: boolean; // Nested checked status
  };
  items?: ListItem[];
}

interface ListBlock {
  type: "list";
  data: {
    items: ListItem[];
    style: "unordered" | "ordered" | "checklist";
  };
}

interface ChecklistBlock {
  type: "checklist";
  data: {
    items: ListItem[];
    style: "checklist";
  };
}

interface QuoteBlock {
  type: "quote";
  data: {
    text: string;
    caption?: string;
    alignment?: "left" | "center" | "right" | "justify";
  };
}

interface DelimiterBlock {
  type: "delimiter";
  data: {};
}

interface CodeBlock {
  type: "code";
  data: {
    code: string;
  };
}

interface TableBlock {
  type: "table";
  data: {
    content: string[][];
  };
}

interface WarningBlockData {
  title: string;
  message: string;
}

interface WarningBlock {
  type: "warning";
  data: WarningBlockData;
}

// Union type for all possible blocks
type EditorJSBlock =
  | HeaderBlock
  | ParagraphBlock
  | ListBlock
  | ChecklistBlock
  | QuoteBlock
  | DelimiterBlock
  | CodeBlock
  | TableBlock
  | WarningBlock;

// Props interface
const EditorJSRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const typedData = data as OutputData;

  // Use default data if blocks are empty
  const blocksToRender: EditorJSBlock[] =
    typedData.blocks && typedData.blocks.length > 0
      ? (typedData.blocks as EditorJSBlock[])
      : (defaultDataEditorJS.blocks as EditorJSBlock[]);

  // Function to extract text from ListItem
  const getItemText = (item: ListItem): string => {
    return item.text || item.content || "";
  };

  // Function to extract checked status from ListItem
  const getItemChecked = (item: ListItem): boolean => {
    return item.checked !== undefined
      ? item.checked
      : item.meta?.checked || false;
  };

  // Recursive function to render lists
  const renderList = (items: ListItem[], style: string) => {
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

  // Component for checklist items
  const ChecklistItemComponent: React.FC<{ item: ListItem }> = ({ item }) => {
    const [checked, setChecked] = useState<boolean>(getItemChecked(item));

    const handleCheckboxChange = () => {
      setChecked(!checked);
      // Optional: Add logic to update the source data if needed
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

  // Component for warning blocks
  const WarningBlockComponent: React.FC<WarningBlockData> = ({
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

  // Type guard to check if a block is a list or checklist
  const isListBlock = (
    block: EditorJSBlock,
  ): block is ListBlock | ChecklistBlock => {
    return block.type === "list" || block.type === "checklist";
  };

  // Function to render each block
  const renderBlock = (block: EditorJSBlock, index: number) => {
    switch (block.type) {
      case "header": {
        const { level, text, alignment } = block.data;

        // Clamp level between 1 and 6
        const headerLevel = Math.min(Math.max(level, 1), 6);
        const Tag = `h${headerLevel}` as keyof JSX.IntrinsicElements;

        // Define text size based on header level
        const textSizeMap: { [key: number]: string } = {
          1: "5xl",
          2: "4xl",
          3: "3xl",
          4: "2xl",
          5: "xl",
          6: "lg",
        };

        const textSize = textSizeMap[headerLevel] || "2xl";

        // Handle alignment
        const validAlignments = ["left", "center", "right", "justify"] as const;
        const align: (typeof validAlignments)[number] =
          validAlignments.includes(alignment as any)
            ? (alignment as (typeof validAlignments)[number])
            : "left";

        // Map alignment to Tailwind CSS classes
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

        // Default alignment is "left"
        const validAlignments = ["left", "center", "right", "justify"] as const;
        const align: (typeof validAlignments)[number] =
          validAlignments.includes(alignment as any)
            ? (alignment as (typeof validAlignments)[number])
            : "left";

        // Map alignment to Tailwind CSS classes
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
      case "list":
      case "checklist": {
        if (isListBlock(block)) {
          const { items, style } = block.data;
          return renderList(items, style);
        }
        return null;
      }
      case "quote": {
        const { text, caption, alignment } = block.data;

        const validAlignments = ["left", "center", "right", "justify"] as const;
        const align: (typeof validAlignments)[number] =
          validAlignments.includes(alignment as any)
            ? (alignment as (typeof validAlignments)[number])
            : "left";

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
        const { title, message } = block.data;
        return (
          <WarningBlockComponent key={index} title={title} message={message} />
        );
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
