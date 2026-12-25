import { useCallback, useMemo, useState } from "react";
import { useFavoritesStore } from "@/app/store/favourites/favourites";
import { updateFavoritesToLoginUser } from "@/app/(common)/common-apis";
import { SidebarStaticItem } from "../constants/sidebar-menu-data";

export interface UseSidebarFavoritesProps {
  staticItems: SidebarStaticItem[];
  hasAnyViewAccess: (module: string, submodules: string[]) => boolean;
}

export const useSidebarFavorites = ({
  staticItems,
  hasAnyViewAccess,
}: UseSidebarFavoritesProps) => {
  const favorites = useFavoritesStore((state) => state.favorites);
  const [expandedFavorites, setExpandedFavorites] = useState(true);

  const toggleFavorite = async (itemId: string | number, _itemName?: string) => {
    const id = String(itemId);
    const currentFavorites = useFavoritesStore.getState().favorites;

    const updatedFavorites = currentFavorites.includes(id)
      ? currentFavorites.filter((fid: string) => fid !== id)
      : [...currentFavorites, id];

    useFavoritesStore.getState().setFavorites(updatedFavorites);

    try {
      await updateFavoritesToLoginUser(updatedFavorites);
    } catch (err) {
      console.error("Failed to update favorites on backend:", err);
    }
  };

  const favoriteMenuItems = useMemo(() => {
    const items: any[] = [];
    const collectFavorites = (menuItems: SidebarStaticItem[]) => {
      menuItems.forEach((item) => {
        const isFav =
          favorites.includes(item.id) ||
          (item.altId && favorites.includes(item.altId));
        if (
          isFav &&
          item.href &&
          !item.children?.length &&
          (!item.module || hasAnyViewAccess(item.module, item.submodules ?? []))
        ) {
          items.push(item);
        }
        if (item.children?.length) collectFavorites(item.children);
      });
    };

    collectFavorites(staticItems);

    const uniqueMap = new globalThis.Map(items.map((item) => [item.id, item]));
    return Array.from(uniqueMap.values());
  }, [favorites, staticItems, hasAnyViewAccess]);

  return {
    favorites,
    expandedFavorites,
    setExpandedFavorites,
    toggleFavorite,
    favoriteMenuItems,
  };
};
