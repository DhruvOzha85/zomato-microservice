import { publicApi } from "./client";

export const customerApiService = {
  register: async (payload) => {
    const { data } = await publicApi.post("/api/auth/register", payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await publicApi.post("/api/auth/login", payload);
    return data;
  },
};
