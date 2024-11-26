import React, { useState } from "react";
import Select, { StylesConfig, components, NoticeProps } from "react-select";
import { SearchType } from "@/types/layout";
import { PageOption } from "@/types/page";
import { useRouter } from "next/navigation"; // Sử dụng useRouter từ next/router
import { FiSearch } from "react-icons/fi";
import { RenderComponentProps } from "@/types/editor";

// Tùy chỉnh NoOptionsMessage bằng tiếng Việt
const CustomNoOptionsMessage = (props: NoticeProps<PageOption>) => {
  return (
    <components.NoOptionsMessage {...props}>
      <span>Không tìm thấy kết quả nào.</span>
    </components.NoOptionsMessage>
  );
};

const SearchRenderer: React.FC<RenderComponentProps> = ({
  data: input,
  pageOptions = [],
  isPreview,
}) => {
  const data = input as SearchType;
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState<PageOption | null>(null);

  const handleSelect = (option: any) => {
    if (option) {
      setSelectedOption(option);

      if (isPreview) {
        // Hiển thị alert xác nhận trước khi điều hướng
        alert(
          `Hành động này sẽ mở trang "${option.title}" với đường dẫn "/${option.path}" sau khi bạn xuất bản`,
        );
        return;
      }

      if (data.openInNewTab) {
        window.open(`/${option.path}`, "_blank");
      } else {
        router.push(`/${option.path}`);
      }
    }
  };

  // Tùy chỉnh giao diện cho react-select dựa trên props
  const customStyles: StylesConfig<PageOption, false> = {
    control: (provided, state) => ({
      ...provided,
      borderRadius: data.borderRadius || 0,
      borderWidth: data.borderThickness || 0,
      borderColor: data.borderColor || "#ccc",
      backgroundColor: data.backgroundColor || "#fff",
      boxShadow: data.shadow ? data.shadow : "none", // Sử dụng shadow từ Tailwind CSS
      height: "100%",
      width: "100%",
      display: "flex",
      alignItems: "center",
      transition: "box-shadow 0.2s",
      "&:hover": {
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Sử dụng shadow của Tailwind CSS khi hover
      },
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused
        ? data.dropdownBackgroundColor || "#f0f0f0"
        : data.dropdownBackgroundColor || "#fff",
      color: data.dropdownTextColor || "#000",
      padding: 10,
    }),
    placeholder: (provided) => ({
      ...provided,
      fontSize: data.fontSize || 14,
      fontWeight: "normal",
      color: "#888",
    }),
    singleValue: (provided) => ({
      ...provided,
      fontSize: data.fontSize || 14,
      fontWeight: "normal",
      color: data.dropdownTextColor || "#000",
    }),
    dropdownIndicator: (provided) => ({
      ...provided,
      color: data.dropdownTextColor || "#000",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: data.dropdownBackgroundColor || "#fff",
      color: data.dropdownTextColor || "#000",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Sử dụng shadow của Tailwind CSS cho menu
    }),
  };

  const options = pageOptions.map((page) => ({
    value: page.path,
    label: page.title,
    ...page,
  }));

  return (
    <div className="relative h-full w-full">
      <Select
        styles={customStyles}
        options={options}
        onChange={handleSelect}
        placeholder={data.placeholder || "Tìm kiếm..."}
        isClearable
        components={{
          IndicatorSeparator: () => null,
          DropdownIndicator: () => <FiSearch className="mr-2 text-xl" />,
          NoOptionsMessage: CustomNoOptionsMessage, // Sử dụng NoOptionsMessage tùy chỉnh
        }}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        className="h-full w-full"
        classNamePrefix="react-select"
      />
    </div>
  );
};

export default SearchRenderer;
