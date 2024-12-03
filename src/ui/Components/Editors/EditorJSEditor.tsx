"use client";

import React, { useRef, useEffect, useCallback } from "react";
import EditorJS, { OutputData } from "@editorjs/editorjs";
import Header from "editorjs-header-with-alignment";
import List from "@editorjs/list";
import Quote from "@editorjs/quote";
import Delimiter from "@editorjs/delimiter";
import Code from "@editorjs/code";
import Table from "@editorjs/table";
import Marker from "@editorjs/marker";
import Underline from "@editorjs/underline";
import InlineCode from "@editorjs/inline-code";
import Warning from "@editorjs/warning";
import Paragraph from "editorjs-paragraph-with-alignment";
import ColorPicker from "editorjs-color-picker";

import debounce from "lodash/debounce";
import { EditorComponentProps } from "@/types/editor";
import { IconHeading, IconText } from "@codexteam/icons";

function EditorJSEditor({ data, updateData }: EditorComponentProps) {
  const editorRef = useRef<EditorJS | null>(null);

  // Hàm lưu nội dung
  const handleSave = async () => {
    if (editorRef.current) {
      try {
        const outputData: OutputData = await editorRef.current.save();
        updateData(outputData);
      } catch {}
    }
  };

  // Debounce để cập nhật dữ liệu tự động
  const debouncedSave = useCallback(
    debounce(() => {
      handleSave();
    }, 500),
    [],
  );

  useEffect(() => {
    if (!editorRef.current) {
      editorRef.current = new EditorJS({
        holder: "editorjs",
        autofocus: true,
        inlineToolbar: [
          "marker",
          "bold",
          "italic",
          "underline",
          "inlineCode",
          "colorPicker",
        ],
        tools: {
          header: {
            class: Header,
            inlineToolbar: true,
            toolbox: [
              {
                icon: IconHeading,
                title: "Heading",
              },
            ],
          },
          paragraph: {
            class: Paragraph,
            inlineToolbar: true,
            toolbox: [
              {
                icon: IconText,
                title: "Paragraph",
              },
            ],
          },
          list: List,
          quote: Quote,
          delimiter: Delimiter,
          code: Code,
          table: Table,
          underline: Underline,
          marker: Marker,
          inlineCode: {
            class: InlineCode,
            shortcut: "CMD+SHIFT+M",
          },
          warning: Warning,
          colorPicker: ColorPicker,
        },
        data: (data as OutputData) ?? undefined,
        onChange: () => {
          debouncedSave();
        },
        i18n: {
          messages: {
            ui: {
              blockTunes: {
                toggler: {
                  "Click to tune": "Nhấn để điều chỉnh",
                  "or drag to move": "hoặc kéo để di chuyển",
                },
              },
              inlineToolbar: {
                converter: {
                  "Convert to": "Chuyển thành",
                },
              },
              toolbar: {
                toolbox: {
                  Add: "Thêm",
                  Filter: "Lọc", // Dịch từ "Filter"
                },
              },
              popover: {
                Filter: "Lọc",
                "Nothing found": "Không tìm thấy",
                "Convert to": "Chuyển thành",
              },
            },
            toolNames: {
              Text: "Văn bản",
              Heading: "Tiêu đề",
              List: "Danh sách",
              Checklist: "Danh sách kiểm tra",
              Quote: "Trích dẫn",
              Code: "Mã nguồn",
              Delimiter: "Phân cách",
              "Raw HTML": "HTML thô",
              Table: "Bảng",
              Link: "Liên kết",
              Marker: "Đánh dấu",
              Bold: "In đậm",
              Italic: "In nghiêng",
              InlineCode: "Mã nội tuyến",
              "Unordered List": "Danh sách không thứ tự",
              "Ordered List": "Danh sách có thứ tự",
              "Heading 1": "Tiêu đề 1",
              "Heading 2": "Tiêu đề 2",
              "Heading 3": "Tiêu đề 3",
              "Heading 4": "Tiêu đề 4",
              "Heading 5": "Tiêu đề 5",
              "Heading 6": "Tiêu đề 6",
              Underline: "Gạch đích",
              Warning: "Cảnh báo",
              Color: "Màu sắc",
              Paragraph: "Đoạn văn",
            },
            tools: {
              list: {
                "Start with": "Bắt đầu với",
                "Counter type": "Kiểu đánh số",
                Numeric: "Số",
                "Lower Roman": "Số La Mã thường",
                "Upper Roman": "Số La Mã in hoa",
                "Lower Alpha": "Chữ cái thường",
                "Upper Alpha": "Chữ cái in hoa",
                "Unordered List": "Danh sách không thứ tự",
                "Ordered List": "Danh sách có thứ tự",
                Unordered: "Không thứ tự",
                Ordered: "Có thứ tự",
                Checklist: "Danh sách kiểm tra",
              },
              /**
               * Phần dịch dành cho các công cụ cụ thể
               */
              warning: {
                Title: "Tiêu đề",
                Message: "Thông điệp",
              },

              link: {
                "Add a link": "Thêm liên kết",
              },

              stub: {
                "The block can not be displayed correctly.":
                  "Block không thể hiển thị chính xác.",
              },
            },
            blockTunes: {
              delete: {
                Delete: "Xóa",
                "Click to delete": "Nhấn để xóa",
              },
              moveUp: {
                "Move up": "Di chuyển lên",
              },
              moveDown: {
                "Move down": "Di chuyển xuống",
              },
            },
          },
        },
      });
    }
    return () => {
      if (editorRef.current?.destroy) {
        // editorRef.current.destroy();
        // editorRef.current = null;
      }
      debouncedSave.cancel();
    };
  }, [data, debouncedSave]);

  return (
    <div className="w-full h-full overflow-auto">
      <div id="editorjs" className="w-full h-full"></div>
    </div>
  );
}

export default EditorJSEditor;
