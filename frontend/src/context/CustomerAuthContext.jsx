import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/config/env";
import { decodeJwtPayload } from "@/utils/format";

const CustomerAuthContext = createContext(null);

const readStoredCustomer = () => {
  const token = localStorage.getItem(STORAGE_KEYS.CUSTOMER_TOKEN);
  if (!token) return { token: null, user: null };
  const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMER_INFO);
  const parsed = raw ? JSON.parse(raw) : decodeJwtPayload(token);
  return { token, user: parsed };
};

export function CustomerAuthProvider({ children }) {
  const [{ token, user }, setAuth] = useState(readStoredCustomer);

  useEffect(() => {
    const onUnauthorized = () => setAuth({ token: null, user: null });
    window.addEventListener("zomato:customer-unauthorized", onUnauthorized);
    return () => window.removeEventListener("zomato:customer-unauthorized", onUnauthorized);
  }, []);

  const loginSuccess = (newToken, extraUser = null) => {
    const payload = extraUser || decodeJwtPayload(newToken) || {};
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_INFO, JSON.stringify(payload));
    setAuth({ token: newToken, user: payload });
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER_INFO);
    setAuth({ token: null, user: null });
  };

  return (
    <CustomerAuthContext.Provider
      value={{ token, user, isAuthenticated: Boolean(token), loginSuccess, logout }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export const useCustomerAuth = () => {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used inside CustomerAuthProvider");
  return ctx;
};
