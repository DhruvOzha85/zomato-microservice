# Zomato Food Delivery Platform — Frontend

Editorial food-tech React frontend integrated with the Zomato Microservices Backend (`api-gateway :4000`, `user-order-service :5001`, `restaurant-service :5002`, `delivery-service :5003`).

## Setup & Running

1. Configure `frontend/.env` (no secrets):
   ```env
   VITE_API_BASE_URL=http://localhost:4000
   VITE_USER_SERVICE_URL=http://localhost:5001
   VITE_RESTAURANT_SERVICE_URL=http://localhost:5002
   VITE_DELIVERY_SERVICE_URL=http://localhost:5003
   VITE_ENABLE_UNSAFE_DEMO_TOOLS=false
   ```
2. Install & start:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build & test:
   ```bash
   npm run test
   npm run build
   ```

## Implemented Pages

- **Public Website:** `/` (Cinematic Hero Slider + Discovery), `/explore` (Live Restaurant Search), `/restaurant/:id` (Menu & Cart), `/cart`, `/checkout`
- **Customer App:** `/login`, `/register`, `/account`, `/account/orders`, `/account/orders/:id` (Order progress timeline + PLACED cancellation)
- **Rider App:** `/rider/login`, `/rider/register`, `/rider/dashboard` (Separate rider JWT, availability toggle, task actions), `/rider/current-delivery`
- **Studio & Ops:** `/studio`, `/studio/restaurants`, `/studio/restaurants/:id/menu`, `/ops/health`, `/dev/api-console` (dev only)

## Phase 6 — Backend Integration Gap & Security Proposal (Pending Approval)

1. **`GET /api/riders/delivery/offers`** (`services/delivery-service`): Return `DeliveryTask.find({ deliveryBoy: req.deliveryBoy.id, status: "offered" })` behind rider `auth` middleware so riders can discover offered tasks without manual task IDs.
2. **Restaurant Owner/Admin Auth** (`services/restaurant-service`): Protect `POST /api/restaurants` and `POST /api/restaurants/:restaurantId/foods` with JWT + role verification.
3. **Protect Internal Delivery Mutations** (`services/delivery-service`): Require internal service key or authorized role on `POST /delivery/request` and `POST /delivery/:taskId/cancel`.
4. **Atomic `cancelOrder` & `delivery.cancelled` Guard** (`services/user-order-service`): Add `AND status = 'PLACED'` to `UPDATE orders` and prevent `delivery.cancelled` from overwriting `CANCELLED` orders.
