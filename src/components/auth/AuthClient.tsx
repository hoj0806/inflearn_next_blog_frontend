"use client";

import clientApi from "@/lib/api/clientApi";
import { useAuthStore } from "@/stores/authStore";
import { useEffect } from "react";

export default function AuthClient({ accessToken }: { accessToken: string }) {
  const setIsLoading = useAuthStore((state) => state.setIsLoading);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    if (!accessToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    const fetchUser = async () => {
      setIsLoading(true);

      try {
        const res = await clientApi("/auth/me", {
          method: "GET",
        });

        if (!res.ok) {
          setUser(null);
          return;
        }

        const user = await res.json();
        setUser(user);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [accessToken, setUser, setIsLoading]);
  return null;
}
