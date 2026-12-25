"use client";
import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/app/(common)/(components)/(models)/input";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  iconClassName?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  iconClassName = "",
}) => {
  return (
    <div className="relative">
      <Search className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 ${iconClassName}`} />
      <Input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`pl-10 h-10 border border-border  bg-background dark:bg-background text-sm placeholder:text-sub focus:border-primary/50 focus:ring-1 focus:ring-primary/50 ${className}`}
      />
    </div>
  );
};

export default SearchInput;
