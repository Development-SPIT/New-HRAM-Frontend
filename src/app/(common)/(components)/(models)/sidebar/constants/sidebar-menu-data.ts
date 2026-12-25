import {
  Building,
  Building2,
  Mail,
  Settings,
  Shield,
  Users,
} from "lucide-react";

export interface SidebarStaticItem {
  id: string;
  name: string;
  icon?: any;
  href?: string;
  activeKey?: string;
  badgeKey?: string;
  permission?: string;
  altId?: string;
  module?: string;
  submodules?: string[];
  children?: SidebarStaticItem[];
}

// Pathname to activeSection mapping for nested & submodule routes
export const PATH_TO_SECTION_MAP: Record<string, string> = {
  "/organization-profile": "organization",
  "/roles-permissions": "roles-permissions",
  "/roles-permissions/role-view": "roles-permissions",
  "/users": "users",
  "/help-support": "help-support",
};

export const getResolvedSection = (path: string): string => {
  if (!path) return "";
  if (PATH_TO_SECTION_MAP[path]) return PATH_TO_SECTION_MAP[path];
  for (const [route, key] of Object.entries(PATH_TO_SECTION_MAP)) {
    if (path.startsWith(route + "/")) return key;
  }
  return path.replace(/^\//, "");
};

export const PERMISSION_MODULE_MAP: Record<string, string> = {
  organization: "Organization Profile",
  "roles-permissions": "Roles & Permission",
  users: "Users",
};

/**
 * Checks which collapsible sections should be expanded initially based on pathname.
 */
export const getInitialExpandedSections = (pathname?: string | null): Record<string, boolean> => {
  if (!pathname) return {};
  const map: Record<string, boolean> = {};

  if (
    pathname === "/organization-profile" || pathname.startsWith("/organization-profile/") ||
    pathname === "/roles-permissions" || pathname.startsWith("/roles-permissions/") ||
    pathname === "/users" || pathname.startsWith("/users/")
  ) {
    map["settings"] = true;
    map["settings-organizational"] = true;
  }

  return map;
};

export const getStaticItems = (): SidebarStaticItem[] => [
    {
      id: "settings",
      name: "Setting",
      icon: Settings,
      children: [
        {
          id: "organizational",
          name: "Organizational",
          icon: Building,
          children: [
            {
              id: "organization",
              name: "Organization",
              icon: Building2,
              href: "/organization-profile",
            },
            {
              id: "roles-permissions",
              name: "Role & Permission",
              icon: Shield,
              href: "/roles-permissions/role-view",
            },
            {
              id: "users",
              name: "User",
              icon: Users,
              href: "/users",
            },
          ],
        },
      ],
    },
    {
      id: "help-support",
      name: "Help and Support",
      icon: Mail,
      href: "/help-support",
    },
  ];

// =========================================================================
// 🚀 SHARED MENU CONFIGURATIONS (SINGLE SOURCE OF TRUTH)
// Used by both expanded Section components and collapsed Flyout panels
// =========================================================================

export const SETTINGS_ORGANIZATIONAL_ITEMS = [
  {
    key: "organization",
    module: "Organization Setting",
    submodule: "Profile",
    label: "Organization",
    icon: Building2,
    defaultHref: "/organization-profile",
  },
  {
    key: "roles-permissions",
    module: "Organization Setting",
    submodule: "Roles & Permission",
    label: "Role & Permission",
    icon: Shield,
    href: "/roles-permissions/role-view",
  },
  {
    key: "users",
    module: "Organization Setting",
    submodule: "User",
    label: "User",
    icon: Users,
    href: "/users",
  },
];
