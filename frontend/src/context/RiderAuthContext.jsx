import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/config/env";

const RiderAuthContext = createContext(null);

const readStoredRider = () => {
  const token = localStorage.getItem(STORAGE_KEYS.RIDER_TOKEN);
  if (!token) return { token: null, rider: null };
  const raw = localStorage.getItem(STORAGE_KEYS.RIDER_INFO);
  return { token, rider: raw ? JSON.parse(raw) : null };
};

export function RiderAuthProvider({ children }) {
  const [{ token, rider }, setAuth] = useState(readStoredRider);

  useEffect(() => {
    const onUnauthorized = () => setAuth({ token: null, rider: null });
    window.addEventListener("zomato:rider-unauthorized", onUnauthorized);
    return () => window.removeEventListener("zomato:rider-unauthorized", onUnauthorized);
  }, []);

  const loginSuccess = (newToken, riderData) => {
    localStorage.setItem(STORAGE_KEYS.RIDER_TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.RIDER_INFO, JSON.stringify(riderData || null));
    setAuth({ token: newToken, rider: riderData || null });
  };

  const clearRiderSession = () => {
    localStorage.removeItem(STORAGE_KEYS.RIDER_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.RIDER_INFO);
    setAuth({ token: null, rider: null });
  };

  return (
    <RiderAuthContext.Provider
      value={{
        token,
        rider,
        isAuthenticated: Boolean(token),
        loginSuccess,
        clearRiderSession,
      }}
    >
      {children}
    </RiderAuthContext.Provider>
  );
}

export const useRiderAuth = () => {
  const ctx = useContext(RiderAuthContext);
  if (!ctx) throw new Error("useRiderAuth must be used inside RiderAuthProvider");
  return ctx;
};
