export interface ThemePreset {
  name: string;
  primaryColor: string;
  description: string;
}

export const themePresets: ThemePreset[] = [
  {
    name: "Ocean Blue",
    primaryColor: "#0068FF",
    description: "Default ocean blue theme",
  },
  {
    name: "Forest Green",
    primaryColor: "#22C55E",
    description: "Natural forest green",
  },
  {
    name: "Sunset Orange",
    primaryColor: "#F97316",
    description: "Warm sunset orange",
  },
  {
    name: "Purple Rain",
    primaryColor: "#8B5CF6",
    description: "Elegant purple theme",
  },
  { name: "Rose Pink", primaryColor: "#EC4899", description: "Soft rose pink" },
  {
    name: "Emerald",
    primaryColor: "#10B981",
    description: "Vibrant emerald green",
  },
  {
    name: "Crimson Red",
    primaryColor: "#EF4444",
    description: "Bold crimson red",
  },
  {
    name: "Amber Gold",
    primaryColor: "#F59E0B",
    description: "Rich amber gold",
  },
];
