import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getInitialExpandedSections,
  getResolvedSection,
} from "../constants/sidebar-menu-data";

export const useSidebarActiveSection = () => {
  const pathname = usePathname();

  const [activeSection, setActiveSection] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(
    () => getInitialExpandedSections(pathname),
  );

  const toggleSection = (key: string, value?: boolean) => {
    setExpandedSections((prev) => ({
      ...prev,
      [key]: typeof value === "boolean" ? value : !prev[key],
    }));
  };

  // Sync activeSection with pathname
  useEffect(() => {
    if (!pathname) return;
    const resolved = getResolvedSection(pathname);
    setActiveSection((prev) => (prev !== resolved ? resolved : prev));
  }, [pathname]);

  // Sync expanded state on pathname change / initial render
  useEffect(() => {
    if (!pathname) return;

    const initial = getInitialExpandedSections(pathname);
    if (Object.keys(initial).length > 0) {
      setExpandedSections((prev) => ({
        ...prev,
        ...initial,
      }));
    }
  }, [pathname]);

  // Active status helpers
  const isOrganizationalActive =
    pathname === "/organization-profile" ||
    pathname?.startsWith("/organization-profile/") ||
    pathname === "/roles-permissions" ||
    pathname?.startsWith("/roles-permissions/") ||
    pathname === "/users" ||
    pathname?.startsWith("/users/") ||
    [
      "organization",
      "roles-permissions",
      "users",
    ].includes(activeSection);

  const isSettingsActive = isOrganizationalActive;

  return {
    pathname,
    activeSection,
    setActiveSection,
    expandedSections,
    setExpandedSections,
    toggleSection,
    isOrganizationalActive,
    isSettingsActive,
  };
};

