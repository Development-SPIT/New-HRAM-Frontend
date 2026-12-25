interface NotificationConfig {
  label: string;
  url: string;
  params: readonly string[];
  tab?: string;
}
export const NOTIFICATION_REDIRECTS: Record<string, NotificationConfig> = {
  user_profile: {
    label: "User Profile",
    url: "/user-profile",
    params: [],
  },

  organization_profile: {
    label: "Organization Profile",
    url: "/organization-profile",
    params: [],
  },
  users: {
    label: "Users",
    url: "/users",
    params: [],
  },
  roles_permissions: {
    label: "Roles & Permissions",
    url: "/roles-permissions",
    params: [],
  },
  branch: {
    label: "Branch",
    url: "/organization-profile",
    params: [],
    tab: "branches",
  },
  departments: {
    label: "Departments",
    url: "/organization-profile",
    params: [],
    tab: "departments",
  },
  subscription: {
    label: "Subscription",
    url: "/organization-profile",
    params: [],
    tab: "subscription",
  },
} as const;

export type NotificationRedirectKey = keyof typeof NOTIFICATION_REDIRECTS;
