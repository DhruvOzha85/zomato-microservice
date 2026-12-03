import { publicApi, riderApi } from "./client";

export const riderApiService = {
  register: async (payload) => {
    const { data } = await publicApi.post("/api/riders/register", payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await publicApi.post("/api/riders/login", payload);
    return data;
  },
  logout: async () => {
    const { data } = await riderApi.post("/api/riders/logout");
    return data;
  },
  getProfile: async () => {
    const { data } = await riderApi.get("/api/riders/profile");
    return data.rider;
  },
  getStatus: async () => {
    const { data } = await riderApi.get("/api/riders/status");
    return data;
  },
  goOnline: async () => {
    const { data } = await riderApi.patch("/api/riders/status/online");
    return data;
  },
  goOffline: async () => {
    const { data } = await riderApi.patch("/api/riders/status/offline");
    return data;
  },
  getCurrentOrder: async () => {
    const { data } = await riderApi.get("/api/riders/orders/current");
    return data.currentOrder;
  },
  acceptTask: async (taskId) => {
    const { data } = await riderApi.post(`/api/riders/delivery/${taskId}/accept`);
    return data;
  },
  rejectTask: async (taskId) => {
    const { data } = await riderApi.post(`/api/riders/delivery/${taskId}/reject`);
    return data;
  },
  startPickup: async (taskId) => {
    const { data } = await riderApi.patch(`/api/riders/delivery/${taskId}/start-pickup`);
    return data;
  },
  arriveRestaurant: async (taskId) => {
    const { data } = await riderApi.patch(`/api/riders/delivery/${taskId}/arrive-restaurant`);
    return data;
  },
  confirmPickup: async (taskId) => {
    const { data } = await riderApi.patch(`/api/riders/delivery/${taskId}/confirm-pickup`);
    return data;
  },
  startDelivery: async (taskId) => {
    const { data } = await riderApi.patch(`/api/riders/delivery/${taskId}/start-delivery`);
    return data;
  },
  arriveCustomer: async (taskId) => {
    const { data } = await riderApi.patch(`/api/riders/delivery/${taskId}/arrive-customer`);
    return data;
  },
  sendDeliveryRequest: async (payload) => {
    const { data } = await publicApi.post("/api/riders/delivery/request", payload);
    return data;
  },
  cancelAssignment: async (taskId) => {
    const { data } = await publicApi.post(`/api/riders/delivery/${taskId}/cancel`);
    return data;
  },
};
