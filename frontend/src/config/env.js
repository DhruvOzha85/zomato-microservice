export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
  USER_SERVICE_URL: import.meta.env.VITE_USER_SERVICE_URL || "http://localhost:5001",
  RESTAURANT_SERVICE_URL: import.meta.env.VITE_RESTAURANT_SERVICE_URL || "http://localhost:5002",
  DELIVERY_SERVICE_URL: import.meta.env.VITE_DELIVERY_SERVICE_URL || "http://localhost:5003",
  ENABLE_UNSAFE_DEMO_TOOLS: import.meta.env.VITE_ENABLE_UNSAFE_DEMO_TOOLS === "true",
  IS_DEV: import.meta.env.DEV,
};

export const STORAGE_KEYS = {
  CUSTOMER_TOKEN: "zomato_customer_token",
  CUSTOMER_INFO: "zomato_customer_info",
  RIDER_TOKEN: "zomato_rider_token",
  RIDER_INFO: "zomato_rider_info",
  CART: "zomato_cart",
  FAVOURITES: "zomato_favourites",
  RECENTLY_VIEWED: "zomato_recently_viewed",
  SAVED_ADDRESSES: "zomato_saved_addresses",
};
