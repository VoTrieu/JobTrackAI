"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ApiError, clearToken, getMe, getToken } from "@/lib/api";
import type { User } from "@/types";

interface AuthContextValue {
  user: User;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

type Status = "loading" | "authed";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let active = true;

    if (!getToken()) {
      router.replace("/login");
      return;
    }

    getMe()
      .then((me) => {
        if (!active) return;
        setUser(me);
        setStatus("authed");
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) clearToken();
        router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  function logout() {
    clearToken();
    router.replace("/login");
  }

  if (status === "loading" || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
