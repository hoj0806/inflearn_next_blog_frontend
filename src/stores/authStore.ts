import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UserStore {
  isLoading: boolean;
  user: User | null;
  setUser: (user: User | null) => void;
  setIsLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<UserStore>()(
  devtools(
    (set) => ({
      isLoading: true,
      user: null,
      setUser: (user) => set({ user }),
      setIsLoading: (isLoading) => set({ isLoading }),
    }),
    {
      enabled: process.env.NODE_ENV == "development",
    },
  ),
);
