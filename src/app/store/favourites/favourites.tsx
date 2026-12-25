// favoritesStore.ts
import { useAuthStore } from "@/app/(auth)/store/authStore";
import { create } from "zustand";

const storageKey = () => {
  const id = useAuthStore.getState().user?.system_user_id;
  return id ? `favorites:${id}` : null;
};

export const useFavoritesStore = create<any>((set) => ({
  favorites: [],

  setFavorites: (fav: string[]) => {
    set({ favorites: fav });
    const key = storageKey();
    if (key) localStorage.setItem(key, JSON.stringify(fav));
  },

  loadFromSession: () => {
    localStorage.removeItem("favorites"); // legacy unscoped key, never read again
    const key = storageKey();
    const stored = key ? localStorage.getItem(key) : null;
    set({ favorites: stored ? JSON.parse(stored) : [] }); // always set, never keep the previous user's list
  },

  clearFavorites: () => {
    const key = storageKey();
    if (key) localStorage.removeItem(key);
    set({ favorites: [] });
  },
}));