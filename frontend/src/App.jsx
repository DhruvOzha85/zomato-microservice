import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { RiderAuthProvider } from "@/context/RiderAuthContext";
import { CartProvider } from "@/context/CartContext";
import { PreferencesProvider } from "@/context/PreferencesContext";
import { CustomerRoute, RiderRoute } from "@/routes/ProtectedRoutes";
import { ENV } from "@/config/env";

import { HomePage } from "@/pages/HomePage";
import { ExplorePage } from "@/pages/ExplorePage";
import { RestaurantDetailPage } from "@/pages/RestaurantDetailPage";
import { CartPage } from "@/pages/CartPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { CustomerDashboardPage } from "@/pages/CustomerDashboardPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { OrderDetailPage } from "@/pages/OrderDetailPage";
import { RiderLoginPage } from "@/pages/RiderLoginPage";
import { RiderRegisterPage } from "@/pages/RiderRegisterPage";
import { RiderDashboardPage } from "@/pages/RiderDashboardPage";
import { RiderCurrentDeliveryPage } from "@/pages/RiderCurrentDeliveryPage";
import { StudioOverviewPage } from "@/pages/StudioOverviewPage";
import { StudioRestaurantsPage } from "@/pages/StudioRestaurantsPage";
import { StudioMenuPage } from "@/pages/StudioMenuPage";
import { OpsHealthPage } from "@/pages/OpsHealthPage";
import { DevApiConsolePage } from "@/pages/DevApiConsolePage";
import { NotFoundPage } from "@/pages/NotFoundPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <CustomerAuthProvider>
          <RiderAuthProvider>
            <CartProvider>
              <PreferencesProvider>
                <BrowserRouter>
                  <Routes>
                    {/* Public */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />

                    {/* Customer Auth & Account */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/account" element={<CustomerRoute><CustomerDashboardPage /></CustomerRoute>} />
                    <Route path="/account/orders" element={<CustomerRoute><OrdersPage /></CustomerRoute>} />
                    <Route path="/account/orders/:id" element={<CustomerRoute><OrderDetailPage /></CustomerRoute>} />

                    {/* Rider Portal */}
                    <Route path="/rider/login" element={<RiderLoginPage />} />
                    <Route path="/rider/register" element={<RiderRegisterPage />} />
                    <Route path="/rider/dashboard" element={<RiderRoute><RiderDashboardPage /></RiderRoute>} />
                    <Route path="/rider/current-delivery" element={<RiderRoute><RiderCurrentDeliveryPage /></RiderRoute>} />

                    {/* Studio & Ops */}
                    <Route path="/studio" element={<StudioOverviewPage />} />
                    <Route path="/studio/restaurants" element={<StudioRestaurantsPage />} />
                    <Route path="/studio/restaurants/:id/menu" element={<StudioMenuPage />} />
                    <Route path="/ops/health" element={<OpsHealthPage />} />
                    {ENV.IS_DEV && <Route path="/dev/api-console" element={<DevApiConsolePage />} />}

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </BrowserRouter>
                <Toaster position="top-right" richColors />
              </PreferencesProvider>
            </CartProvider>
          </RiderAuthProvider>
        </CustomerAuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
