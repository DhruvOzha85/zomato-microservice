import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { RiderAuthProvider } from "@/context/RiderAuthContext";
import { CartProvider } from "@/context/CartContext";
import { PreferencesProvider } from "@/context/PreferencesContext";
import { HeroSlider } from "@/components/HeroSlider";
import { LoginPage } from "@/pages/LoginPage";
import { ExplorePage } from "@/pages/ExplorePage";
import { restaurantApiService } from "@/api/restaurantApi";

const wrap = (ui) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <CustomerAuthProvider>
        <RiderAuthProvider>
          <CartProvider>
            <PreferencesProvider>
              <MemoryRouter>{ui}</MemoryRouter>
            </PreferencesProvider>
          </CartProvider>
        </RiderAuthProvider>
      </CustomerAuthProvider>
    </QueryClientProvider>
  );
};

describe("UI Pages & Components", () => {
  it("renders HeroSlider and switches food scenes on tab click", () => {
    wrap(<HeroSlider />);
    expect(screen.getByText(/Good food deserves a beautiful journey/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /02.*Street Food/i }));
    expect(screen.getByText(/Bold spices, crisp textures/i)).toBeInTheDocument();
  });

  it("validates LoginPage email and password fields", async () => {
    wrap(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: /Sign in/i }));
    expect(await screen.findByText(/Enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/Password is required/i)).toBeInTheDocument();
  });

  it("renders live restaurants on ExplorePage", async () => {
    vi.spyOn(restaurantApiService, "getAll").mockResolvedValue([
      { _id: "r1", name: "Spice Villa", address: "Navrangpura", createdAt: new Date().toISOString() },
    ]);
    wrap(<ExplorePage />);
    expect(await screen.findByText("Spice Villa")).toBeInTheDocument();
    expect(screen.getByText("Navrangpura")).toBeInTheDocument();
  });
});
