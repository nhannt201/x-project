import { FiSearch } from "react-icons/fi";
import React from "react";

interface SearchInputProps {
  searchQuery: string;
  handleSearch: (value: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  className?: string;
}

export default function SearchInput({
  searchQuery,
  handleSearch,
  placeholder = "Tìm kiếm...",
  className,
}: SearchInputProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row justify-between items-center mb-4 ${className}`}
    >
      <div className="relative w-full mb-4 sm:mb-0">
        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={handleSearch}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}
