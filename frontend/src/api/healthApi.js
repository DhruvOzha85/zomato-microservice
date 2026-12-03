import axios from "axios";
import { ENV } from "@/config/env";

const SERVICE_TARGETS = [
  { key: "gateway", name: "API Gateway", port: 4000, url: `${ENV.API_BASE_URL}/health` },
  { key: "userOrder", name: "User & Order Service", port: 5001, url: `${ENV.USER_SERVICE_URL}/health` },
  { key: "restaurant", name: "Restaurant Service", port: 5002, url: `${ENV.RESTAURANT_SERVICE_URL}/health` },
  { key: "delivery", name: "Delivery Service", port: 5003, url: `${ENV.DELIVERY_SERVICE_URL}/health` },
];

export const healthApiService = {
  checkAll: async () => {
    const checks = await Promise.all(
      SERVICE_TARGETS.map(async (svc) => {
        const start = performance.now();
        try {
          const res = await axios.get(svc.url, { timeout: 5000 });
          const durationMs = Math.round(performance.now() - start);
          return {
            ...svc,
            status: "online",
            durationMs,
            checkedAt: new Date().toISOString(),
            payload: res.data,
            error: null,
          };
        } catch (err) {
          const durationMs = Math.round(performance.now() - start);
          return {
            ...svc,
            status: "offline",
            durationMs,
            checkedAt: new Date().toISOString(),
            payload: null,
            error: err.response?.data?.message || err.message || "Service unreachable",
          };
        }
      })
    );
    return checks;
  },
};
