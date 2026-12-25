// DropdownLoader.tsx - Same UI as original but smaller
import React from "react";

interface DropdownLoaderProps {
  className?: string;
}

const DropdownLoader: React.FC<DropdownLoaderProps> = ({ className = "" }) => {
  return (
    <div className={`flex justify-center items-center py-6 ${className}`}>
      <div className="flex items-end gap-2">
        <div className="w-3 h-3 bg-gradient-to-br from-blue-600 to-blue-500 rounded-full animate-[bounce_0.6s_ease-in-out_infinite] shadow-md shadow-blue-400/40"></div>
        <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-blue-300 rounded-full animate-[bounce_0.6s_ease-in-out_infinite_0.2s] shadow-md shadow-blue-300/40"></div>
        <div className="w-3 h-3 bg-gradient-to-br from-sky-400 to-sky-300 rounded-full animate-[bounce_0.6s_ease-in-out_infinite_0.4s] shadow-md shadow-sky-300/40"></div>
      </div>
    </div>
  );
};

export default DropdownLoader;