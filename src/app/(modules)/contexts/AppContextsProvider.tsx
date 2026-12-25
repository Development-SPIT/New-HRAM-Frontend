"use client";

import React from "react";
import { SidebarRefreshProvider } from "./SidebarRefreshContext/SidebarRefreshContext";
// import other providers as you add them

export const AppContextsProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarRefreshProvider>
      {children}
    </SidebarRefreshProvider>
  );
};
