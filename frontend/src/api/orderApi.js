import { customerApi } from "./client";

export const orderApiService = {
  create: async (payload) => {
    const { data } = await customerApi.post("/api/orders", payload);
    return data;
  },
  getAll: async () => {
    const { data } = await customerApi.get("/api/orders");
    return data.orders || [];
  },
  getById: async (id) => {
    const { data } = await customerApi.get(`/api/orders/${id}`);
    return data.order;
  },
  cancel: async (id) => {
    const { data } = await customerApi.patch(`/api/orders/${id}/cancel`);
    return data;
  },
};
