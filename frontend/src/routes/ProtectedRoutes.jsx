import { Navigate } from "react-router-dom";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useRiderAuth } from "@/context/RiderAuthContext";

export function CustomerRoute({ children }) {
  const { isAuthenticated } = useCustomerAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export function RiderRoute({ children }) {
  const { isAuthenticated } = useRiderAuth();
  return isAuthenticated ? children : <Navigate to="/rider/login" replace />;
}
