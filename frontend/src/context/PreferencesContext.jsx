import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/config/env";

const PreferencesContext = createContext(null);

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function PreferencesProvider({ children }) {
  const [favourites, setFavourites] = useState(() => readJson(STORAGE_KEYS.FAVOURITES, []));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readJson(STORAGE_KEYS.RECENTLY_VIEWED, []));
  const [savedAddresses, setSavedAddresses] = useState(() => readJson(STORAGE_KEYS.SAVED_ADDRESSES, []));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify(favourites));
  }, [favourites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVED_ADDRESSES, JSON.stringify(savedAddresses));
  }, [savedAddresses]);

  const toggleFavourite = (restaurant) => {
    if (!restaurant?._id) return;
    setFavourites((prev) =>
      prev.some((r) => r._id === restaurant._id)
        ? prev.filter((r) => r._id !== restaurant._id)
        : [{ _id: restaurant._id, name: restaurant.name, address: restaurant.address }, ...prev]
    );
  };

  const isFavourite = (id) => favourites.some((r) => r._id === id);

  const trackViewed = (restaurant) => {
    if (!restaurant?._id) return;
    setRecentlyViewed((prev) => [
      { _id: restaurant._id, name: restaurant.name, address: restaurant.address },
      ...prev.filter((r) => r._id !== restaurant._id),
    ].slice(0, 6));
  };

  const saveAddress = (label, address) => {
    if (!address?.trim()) return;
    const entry = { id: Date.now().toString(), label: label?.trim() || "Saved", address: address.trim() };
    setSavedAddresses((prev) => [entry, ...prev.filter((a) => a.address !== entry.address)].slice(0, 5));
  };

  const removeAddress = (id) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <PreferencesContext.Provider
      value={{
        favourites,
        recentlyViewed,
        savedAddresses,
        toggleFavourite,
        isFavourite,
        trackViewed,
        saveAddress,
        removeAddress,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export const usePreferences = () => {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used inside PreferencesProvider");
  return ctx;
};
