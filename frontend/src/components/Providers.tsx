"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/lib/store";
import { bootstrapAuth } from "@/lib/slices/authSlice";
import { getStoredToken, setAuthToken } from "@/lib/api";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const t = getStoredToken();
    if (t) setAuthToken(t);
    store.dispatch(bootstrapAuth());
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
