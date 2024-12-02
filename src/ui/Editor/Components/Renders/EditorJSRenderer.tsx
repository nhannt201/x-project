// src/components/EditorJSRenderer.tsx

import React, { useState } from "react";
import DOMPurify from "dompurify";
import { OutputData } from "@editorjs/editorjs";
import { RenderComponentProps } from "@/types/editor";
import { ChecklistItem } from "@/types/editorjs/types";
import { defaultDataEditorJS } from "@/utils/constant";

const EditorJSRenderer: React.FC<RenderComponentProps> = ({ data }) => {
  const typedData = data as OutputData;
  // Use default data if data.blocks is empty
  const blocksToRender =
    typedData.blocks && typedData.blocks.length > 0
      ? typedData.blocks
      : defaultDataEditorJS.blocks;

  const renderBlock = (block: OutputData["blocks"][0], index: number) => {
    switch (block.type) {
      case "header": {
        const { level, text } = block.data;
        const Tag = `h${level}` as keyof JSX.IntrinsicElements;
        const textSize = level === 1 ? "4xl" : level === 2 ? "3xl" : "2xl";
        return (
          <Tag
            key={index}
            className={`text-${textSize} font-bold my-4`}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
          />
        );
      }
      case "paragraph": {
        const { text } = block.data;
        return (
          <p
            key={index}
            className="my-2 text-base"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
          />
        );
      }
      case "list": {
        const { items, style } = block.data;
        const ListTag = style === "ordered" ? "ol" : "ul";
        const listStyle = style === "ordered" ? "decimal" : "disc";
        return (
          <ListTag key={index} className={`list-${listStyle} list-inside my-2`}>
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
      case "quote": {
        const { text, caption, alignment } = block.data;
        return (
          <blockquote
            key={index}
            className={`border-l-4 border-gray-300 pl-4 italic my-4 text-${alignment || "left"}`}
          >
            {/* Use a span to set the main text */}
            <span
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(text) }}
            />
            {/* Conditionally render the caption */}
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
      case "checklist": {
        const { items } = block.data as { items: ChecklistItem[] };
        // Initialize state for checklist items
        const [checklistItems, setChecklistItems] =
          useState<ChecklistItem[]>(items);

        const handleCheckboxChange = (idx: number) => {
          const updatedItems = [...checklistItems];
          updatedItems[idx].checked = !updatedItems[idx].checked;
          setChecklistItems(updatedItems);
          // Optionally, update the data source or inform the parent component
        };

        return (
          <ul key={index} className="list-none my-2">
            {checklistItems.map((item: ChecklistItem, idx: number) => (
              <li key={idx} className="flex items-center mb-2 checklist-item">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => handleCheckboxChange(idx)}
                  className="mr-2"
                />
                <span
                  className={item.checked ? "line-through text-gray-500" : ""}
                  // Render sanitized text
                >
                  {DOMPurify.sanitize(item.text)}
                </span>
              </li>
            ))}
          </ul>
        );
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
      default:
        return null;
    }
  };

  return (
    <div className="prose prose-lg max-w-3xl mx-auto p-4">
      {blocksToRender.map((block, index) => renderBlock(block, index))}
    </div>
  );
};

export default EditorJSRenderer;
