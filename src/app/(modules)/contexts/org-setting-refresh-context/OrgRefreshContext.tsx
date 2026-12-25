import { createContext, useContext, useState } from "react";

type OrgSettingsKeys = "orgsettings";

interface OrgRefreshContextType {
    refreshFlags: Record<OrgSettingsKeys, boolean>;
    triggerRefresh: (key: OrgSettingsKeys) => void;
    resetRefresh: (key: OrgSettingsKeys) => void;
}

const OrgRefreshContext = createContext<OrgRefreshContextType | null>(null);

export const OrgRefreshProvider = ({ children }: { children: React.ReactNode }) => {

    const [refreshFlags, setRefreshFlags] = useState<Record<OrgSettingsKeys, boolean>>({
        orgsettings: false,
    });

    const triggerRefresh = (key: OrgSettingsKeys) => {
        setRefreshFlags(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const resetRefresh = (key: OrgSettingsKeys) => {
        setRefreshFlags(prev => ({ ...prev, [key]: false }));
    };


    return (
        <OrgRefreshContext.Provider value={{ refreshFlags, triggerRefresh, resetRefresh }}>
            {children}
        </OrgRefreshContext.Provider>
    );

}

export const useOrgRefresh = () => {
    const ctx = useContext(OrgRefreshContext);
    if (!ctx) throw new Error("useOrgRefresh must be used inside OrgRefreshProvider");
    return ctx;
};


