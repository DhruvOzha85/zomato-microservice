import { publicApi } from "./client";

export const restaurantApiService = {
  getAll: async () => {
    const { data } = await publicApi.get("/api/restaurants");
    return data.restaurants || [];
  },
  getById: async (id) => {
    const { data } = await publicApi.get(`/api/restaurants/${id}`);
    return data.restaurant;
  },
  getFoods: async (restaurantId) => {
    const { data } = await publicApi.get(`/api/restaurants/${restaurantId}/foods`);
    return data.foods || [];
  },
  createRestaurant: async (payload) => {
    const { data } = await publicApi.post("/api/restaurants", payload);
    return data;
  },
  createFood: async (restaurantId, payload) => {
    const { data } = await publicApi.post(`/api/restaurants/${restaurantId}/foods`, payload);
    return data;
  },
};
