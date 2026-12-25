"use client";

import React from "react";
import { useTheme } from "../ThemeProvider";

export interface LogoLoaderProps {
  /** Optional loading message displayed under the spinner */
  label?: string;

  /** Dimension size in pixels of the ring spinner */
  size?: number;

  /** Fullscreen overlay centered loader */
  fullPage?: boolean;

  /** Optional custom CSS class names */
  className?: string;

  showBackground?: boolean;
}

/**
 * LogoLoader Component
 *
 * Theme-aware progress ring spinner with center brand logo.
 */
export const LogoLoader: React.FC<LogoLoaderProps> = ({
  label,
  size,
  fullPage = false,
  className = "",
  showBackground = true,
}) => {
  const currentSize = size || (fullPage ? 96 : 76);

  const { isDark } = useTheme();

  const logoSrc = isDark
    ? "/Norbik-hrms-logo-Light.png"
    : "/Norbik-hrms-logo-Dark.png";

  const containerLayout = fullPage
    ? "fixed inset-0 z-[9999] flex flex-col items-center justify-center"
    : "relative flex flex-col items-center justify-center py-8 px-4 min-h-[200px] w-full";

  const backgroundStyle =
    showBackground && fullPage
      ? "bg-background/85 text-foreground backdrop-blur-md transition-colors duration-300"
      : "bg-transparent text-foreground transition-colors duration-300";

  return (
    <div className={`${containerLayout} ${backgroundStyle} ${className}`}>
      {/* ====================== */}
      {/* Unified Progress Ring */}
      {/* ====================== */}
      <div
        className="relative flex items-center justify-center"
        style={{
          width: currentSize,
          height: currentSize,
        }}
      >
        {/* ====================== */}
        {/* Animated Progress Ring */}
        {/* ====================== */}
        <div
          className="
            absolute inset-0 rounded-full border-4 animate-spin
            border-sky-600/20 border-t-sky-600
            dark:border-sky-400/20
            dark:border-t-sky-400
            dark:drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]
          "
        />

        {/* ====================== */}
        {/* Theme-aware Brand Logo */}
        {/* ====================== */}
        <img
          src={logoSrc}
          alt="Loading..."
          style={{
            width: currentSize * 0.58,
            height: "auto",
          }}
          className="object-contain pointer-events-none select-none transition-opacity duration-300"
        />
      </div>

      {/* ====================== */}
      {/* Loading Label */}
      {/* ====================== */}
      {label && (
        <p className="mt-4 text-sm font-medium tracking-wide text-main animate-pulse">
          {label}
        </p>
      )}
    </div>
  );
};

export default LogoLoader;
