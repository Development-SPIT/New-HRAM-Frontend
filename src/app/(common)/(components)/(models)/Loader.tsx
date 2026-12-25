import React from "react";
import LogoLoader from "./LogoLoader";

export interface LoaderProps {
  /** If true, loader covers the full screen overlay */
  fullPage?: boolean;
  /** Optional loading message text */
  label?: string;
  /** Custom spinner size in px */
  size?: number;
  /** Custom CSS class names */
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ fullPage = false, label, size, className }) => {
  return (
    <LogoLoader
      fullPage={fullPage}
      label={label}
      size={size}
      className={className}
    />
  );
};

export default Loader;
