import { createContext, useContext, useState } from "react";

// Keys you might want to track for refresh, e.g., sidebar sections
type SidebarKeys = "sidebar";

interface SidebarRefreshContextType {
    refreshFlags: Record<SidebarKeys, boolean>;
    triggerRefresh: (key: SidebarKeys) => void;
    resetRefresh: (key: SidebarKeys) => void;
}

const SidebarRefreshContext = createContext<SidebarRefreshContextType | null>(null);

export const SidebarRefreshProvider = ({ children }: { children: React.ReactNode }) => {
    const [refreshFlags, setRefreshFlags] = useState<Record<SidebarKeys, boolean>>({
        sidebar: false,
    });

    const triggerRefresh = (key: SidebarKeys) => {
        setRefreshFlags(prev => ({ ...prev, [key]: !prev[key] })); // toggle flag
    };

    const resetRefresh = (key: SidebarKeys) => {
        setRefreshFlags(prev => ({ ...prev, [key]: false }));
    };

    return (
        <SidebarRefreshContext.Provider value={{ refreshFlags, triggerRefresh, resetRefresh }}>
            {children}
        </SidebarRefreshContext.Provider>
    );
};

export const useSidebarRefresh = () => {
    const ctx = useContext(SidebarRefreshContext);
    if (!ctx) throw new Error("useSidebarRefresh must be used inside SidebarRefreshProvider");
    return ctx;
};
