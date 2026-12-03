export const queryKeys = {
  restaurants: ["restaurants"],
  restaurant: (id) => ["restaurants", id],
  foods: (restaurantId) => ["restaurants", restaurantId, "foods"],
  orders: ["orders"],
  order: (id) => ["orders", String(id)],
  riderProfile: ["rider", "profile"],
  riderStatus: ["rider", "status"],
  riderCurrentOrder: ["rider", "currentOrder"],
  health: ["ops", "health"],
};
