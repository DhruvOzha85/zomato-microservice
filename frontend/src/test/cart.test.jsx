import { describe, expect, it, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "@/context/CartContext";

describe("CartContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds items, calculates subtotal, and switches restaurants cleanly", () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider });

    act(() => {
      result.current.addItem({
        restaurantId: "rest-1",
        restaurantName: "Bistro One",
        food: { _id: "f1", name: "Paneer Tikka", price: 250 },
      });
      result.current.addItem({
        restaurantId: "rest-1",
        restaurantName: "Bistro One",
        food: { _id: "f1", name: "Paneer Tikka", price: 250 },
      });
    });

    expect(result.current.itemCount).toBe(2);
    expect(result.current.subtotal).toBe(500);

    act(() => {
      result.current.addItem({
        restaurantId: "rest-2",
        restaurantName: "Bistro Two",
        food: { _id: "f2", name: "Pasta", price: 300 },
      });
    });

    expect(result.current.cart.restaurantId).toBe("rest-2");
    expect(result.current.itemCount).toBe(1);
    expect(result.current.subtotal).toBe(300);
  });

  it("rejects negative prices", () => {
    const { result } = renderHook(() => useCart(), { wrapper: CartProvider });
    act(() => {
      result.current.addItem({
        restaurantId: "rest-1",
        restaurantName: "Bistro",
        food: { _id: "f1", name: "Invalid", price: -10 },
      });
    });
    expect(result.current.itemCount).toBe(0);
  });
});
