import React from "react";
import Select, {
  StylesConfig,
  components,
  NoticeProps,
  OptionProps,
  SingleValue,
  MenuListProps,
  ActionMeta,
  MultiValue,
} from "react-select";
import { SearchType } from "@/types/layout";
import { PageOption } from "@/types/page";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { RenderComponentProps } from "@/types/editor";

const CustomMenuList: React.FC<MenuListProps<PageOption>> = ({
  children,
  ...props
}) => {
  const maxVisibleOptions = 5;
  return (
    <components.MenuList {...props}>
      {React.Children.toArray(children).slice(0, maxVisibleOptions)}
    </components.MenuList>
  );
};

const CustomNoOptionsMessage = (props: NoticeProps<PageOption>) => {
  return (
    <components.NoOptionsMessage {...props}>
      <span>Không tìm thấy kết quả nào.</span>
    </components.NoOptionsMessage>
  );
};

const CustomOption = (props: OptionProps<PageOption>) => {
  return (
    <components.Option {...props}>
      <div className="flex flex-col">
        <span className="font-semibold truncate">{props.data.title}</span>
        {props.data.description && (
          <span className="text-sm text-gray-500 truncate">
            {props.data.description}
          </span>
        )}
      </div>
    </components.Option>
  );
};

const SearchRenderer: React.FC<RenderComponentProps> = ({
  data: input,
  pageOptions = [],
  isPreview,
}) => {
  const data = input as SearchType;
  const router = useRouter();

  const handleSelect = (
    option: SingleValue<PageOption> | MultiValue<PageOption>,
  ) => {
    // Kiểm tra nếu option là SingleValue
    if (option && !Array.isArray(option)) {
      const opt = option as PageOption;
      if (isPreview) {
        alert(
          `Hành động này sẽ mở trang "${opt.title}" với đường dẫn "/${opt.path}" sau khi bạn xuất bản`,
        );
        return;
      }

      if (data.openInNewTab) {
        window.open(`/${opt.path}`, "_blank");
      } else {
        router.push(`/${opt.path}`);
      }
    }
  };

  // Tùy chỉnh giao diện cho react-select dựa trên props
  const customStyles: StylesConfig<PageOption, false> = {
    control: (provided) => ({
      ...provided,
      borderRadius: data.borderRadius || 0,
      borderWidth: data.borderThickness || 0,
      borderColor: data.borderColor || "#ccc",
      backgroundColor: data.backgroundColor || "#fff",
      boxShadow: data.shadow ? data.shadow : "none",
      height: "100%",
      width: "100%",
      display: "flex",
      alignItems: "center",
      transition: "box-shadow 0.2s",
      "&:hover": {
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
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
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    }),
  };

  // Tạo các option từ pageOptions
  const options = pageOptions.map((page) => ({
    value: page.path,
    label: page.title,
    ...page,
  }));

  // Hàm lọc tùy chỉnh
  const filterOption = (
    candidate: { value: string; label: string; data: PageOption },
    input: string,
  ): boolean => {
    if (!input) return true;
    const searchTerm = input.toLowerCase();
    const { title, keywords, path, description } = candidate.data;

    const isTitleMatch = title
      ? title.toLowerCase().includes(searchTerm)
      : false;
    const isKeywordsMatch = keywords
      ? keywords.toLowerCase().includes(searchTerm)
      : false;
    const isPathMatch = path ? path.toLowerCase().includes(searchTerm) : false;
    const isDescriptionMatch = description
      ? description.toLowerCase().includes(searchTerm)
      : false;

    return isTitleMatch || isKeywordsMatch || isPathMatch || isDescriptionMatch;
  };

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
          NoOptionsMessage: CustomNoOptionsMessage,
          Option: CustomOption,
          MenuList: CustomMenuList,
        }}
        menuPortalTarget={document.body}
        menuPosition="fixed"
        className="h-full w-full"
        classNamePrefix="react-select"
        filterOption={filterOption} // Sử dụng hàm lọc tùy chỉnh
      />
    </div>
  );
};

export default SearchRenderer;
