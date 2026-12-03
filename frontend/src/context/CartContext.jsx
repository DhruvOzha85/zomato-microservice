import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/config/env";

const CartContext = createContext(null);

const EMPTY_CART = { restaurantId: null, restaurantName: "", items: [] };

const readCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    if (!raw) return EMPTY_CART;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.items) ? parsed : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  const addItem = ({ restaurantId, restaurantName, food }) => {
    const price = Number(food.price);
    if (!restaurantId || !food?.name || !Number.isFinite(price) || price < 0) return;

    setCart((prev) => {
      const switchingRestaurant = prev.restaurantId && prev.restaurantId !== restaurantId;
      const baseItems = switchingRestaurant ? [] : prev.items;
      const existing = baseItems.find((i) => i.name === food.name && i.foodId === (food._id || food.foodId));

      const nextItems = existing
        ? baseItems.map((i) =>
            i === existing ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [
            ...baseItems,
            {
              foodId: food._id || food.foodId || food.name,
              name: food.name,
              price,
              quantity: 1,
            },
          ];

      return { restaurantId, restaurantName: restaurantName || prev.restaurantName, items: nextItems };
    });
  };

  const replaceCart = ({ restaurantId, restaurantName, items }) => {
    const cleanItems = (items || [])
      .filter((i) => i.name && Number(i.quantity) > 0 && Number(i.price) >= 0)
      .map((i) => ({
        foodId: i.foodId || i.name,
        name: i.name,
        price: Number(i.price || 0),
        quantity: Number(i.quantity),
      }));
    setCart({ restaurantId, restaurantName: restaurantName || "", items: cleanItems });
  };

  const updateQuantity = (foodId, delta) => {
    setCart((prev) => {
      const nextItems = prev.items
        .map((item) =>
          item.foodId === foodId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0);
      return nextItems.length === 0 ? EMPTY_CART : { ...prev, items: nextItems };
    });
  };

  const removeItem = (foodId) => {
    setCart((prev) => {
      const nextItems = prev.items.filter((item) => item.foodId !== foodId);
      return nextItems.length === 0 ? EMPTY_CART : { ...prev, items: nextItems };
    });
  };

  const clearCart = () => setCart(EMPTY_CART);

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        subtotal,
        addItem,
        replaceCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
};
