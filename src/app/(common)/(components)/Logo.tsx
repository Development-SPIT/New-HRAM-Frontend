"use client"
import { useTheme } from './ThemeProvider';
import { useState } from "react";

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  className?: string;
  hidden?: boolean;
  showContainer?: boolean;
  usedynamiclogo?: boolean;
}

export function Logo({ size = 'md', className = '', hidden = false, showContainer = false, usedynamiclogo = false}: LogoProps) {
  
  
  
  
  
  
  // Use theme context for reliable theme detection
  let isDark = false;
  let themeError = false;
  const [formData,setFormData]=useState<any>({})

  try {
    const { isDark: contextIsDark } = useTheme();
    isDark = contextIsDark;
  } catch (error) {
    // Fallback if not within ThemeProvider
    themeError = true;
    isDark = document.documentElement.classList.contains('dark');
  }

  const sizeClasses = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-10',
    xl: 'h-12',
    '2xl': 'h-16',
    '3xl': 'h-20',
    '4xl': 'h-24'
  };

  if (hidden) {
    return null;
  }
  
  
  // Use appropriate logo based on theme
  // Default dark/light logo
  const defaultLogo = isDark
    ? "/Norbik-hrms-logo-Light.png"
    : "/Norbik-hrms-logo-Dark.png";

  // Dynamic logo URL
  const dynamicLogo = process.env.NEXT_PUBLIC_API_URL
    ? `${process.env.NEXT_PUBLIC_API_URL}${formData.logo}`
    : `${formData.logo}`; // no hardcoded LAN IP fallback


  // Final logo to use
  const logoSrc = usedynamiclogo ? dynamicLogo : defaultLogo;
    

  const logoElement = (
    <img
      src={logoSrc}
      alt="Norbik HRMS"
      className={`${sizeClasses[size]} w-auto object-contain hover:opacity-80 transition-all duration-300 ease-in-out logo-theme-transition ${isDark ? 'logo-dark-mode' : 'logo-light-mode'} ${className}`}
    />
  );
  if (showContainer) {
    return (
      <div className={`fixed top-0 left-0 right-0 bg-background border-b border-border shadow-sm z-50 transition-colors duration-300`}>
        <div className="flex items-center justify-start px-4 py-3">
          {logoElement}
        </div>
      </div>
    );
  }

  return logoElement;
}