import React, { useState } from "react";
import { TemplateSelectionModalProps } from "@/types/template";
import { strings } from "@/ui/Home/Projects/strings";
import Image from "next/image";
const TemplateSelectionModal: React.FC<TemplateSelectionModalProps> = ({
  isOpen,
  onClose,
  templates,
  selectedTemplateId,
  onSelectTemplate,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredTemplates = templates.filter((template) =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-30">
      <div className="bg-white rounded-md p-6 w-full max-w-4xl mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 transition-colors duration-200"
          aria-label={strings.close}
        >
          &#x2715;
        </button>

        <h2 className="text-xl font-bold mb-4">{strings.selectTemplate}</h2>

        <div className="mb-4">
          <input
            type="text"
            placeholder={strings.searchTemplates}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto"
          style={{ maxHeight: "60vh" }}
        >
          {filteredTemplates.length > 0 ? (
            filteredTemplates.map((template) => (
              <div
                key={template.id}
                className={`border rounded-md p-2 flex flex-col ${
                  selectedTemplateId === template.id
                    ? "border-blue-500"
                    : "border-gray-300"
                }`}
              >
                <Image
                  src={template.imageUrl}
                  alt={template.name}
                  style={{ objectFit: "cover" }}
                  width={150}
                  height={150}
                  className="w-full h-32 object-cover rounded-md"
                />
                <h3 className="text-lg font-semibold mt-2">{template.name}</h3>
                <div className="flex justify-between mt-2">
                  <button
                    className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 transition-colors duration-200"
                    onClick={() =>
                      window.open(`/templates/${template.path}`, "_blank")
                    }
                  >
                    {strings.preview}
                  </button>
                  <button
                    className={`px-3 py-1 rounded-md text-sm transition-colors duration-200 ${
                      selectedTemplateId === template.id
                        ? "bg-blue-500 text-white"
                        : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    }`}
                    onClick={() => onSelectTemplate(template)}
                  >
                    {selectedTemplateId === template.id
                      ? strings.selectedTemplate
                      : strings.select}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>{strings.none}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateSelectionModal;
