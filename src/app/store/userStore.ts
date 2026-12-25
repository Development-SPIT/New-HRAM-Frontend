import { create } from "zustand";

const parseStoredLoginUser = (stored: string | null) => {
  if (!stored) return null;
  if (stored === "undefined") {
    if (typeof window !== "undefined") {
      localStorage.removeItem("login_user_profile");
    }
    return null;
  }

  try {
    return JSON.parse(stored);
  } catch {
    if (typeof window !== "undefined") {
      localStorage.removeItem("login_user_profile");
    }
    return null;
  }
};

const getInitialLoginUser = () => {
  if (typeof window === "undefined") return null; // SSR guard
  return parseStoredLoginUser(localStorage.getItem("login_user_profile"));
};

interface LoginUserStore {
  loginUser: any;
  setLoginUser: (user: any) => void;
  loadLoginUser: () => void;
  clearLoginUser: () => void;
}


export const useLoginUserStore = create<LoginUserStore>((set) => ({
  loginUser: getInitialLoginUser(), // <-- hydrated synchronously, no effect needed

  setLoginUser: (user) => {
    set({ loginUser: user });
    localStorage.setItem("login_user_profile", JSON.stringify(user ?? null));
  },

  loadLoginUser: () => {
    const stored = localStorage.getItem("login_user_profile");
    set({ loginUser: parseStoredLoginUser(stored) });
  },

  clearLoginUser: () => {
    localStorage.removeItem("login_user_profile");
    set({ loginUser: null });
  },
}));
