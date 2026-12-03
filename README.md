# Zomato Microservices Backend

A food-delivery microservices architecture built with **Node.js**, **Express 5**, **PostgreSQL**, **MongoDB**, and **RabbitMQ** behind a single **API Gateway**.

**Live API Documentation:** https://dhruv-ozha-s-team.docs.buildwithfern.com/

## Architecture

```
Client
  │
  ▼
API Gateway (:4000)
  ├── /api/auth/*, /api/orders/*           ──▶ User & Order Service (:5001)  [PostgreSQL]
  ├── /api/restaurants/*                   ──▶ Restaurant Service   (:5002)  [MongoDB]
  └── /api/riders/*, /api/delivery-boys/*  ──▶ Delivery Service     (:5003)  [MongoDB]
                                                    ▲
                                                    │
                    RabbitMQ (CloudAMQP) ───────────┘
        order.created / order.cancelled  ──▶  Delivery & Restaurant
        delivery.* status events         ──▶  User & Order Service
```

### Services

| Service | Port | Database | Responsibility |
| --- | --- | --- | --- |
| **API Gateway** | `4000` | — | Single entry point, CORS, reverse proxy to all services |
| **User & Order Service** | `5001` | PostgreSQL | Customer auth (JWT), order creation, listing, cancellation, order status updates |
| **Restaurant Service** | `5002` | MongoDB | Restaurant & menu (food) management, listens to order events |
| **Delivery Service** | `5003` | MongoDB | Rider auth (JWT + `tokenVersion`), availability, delivery task lifecycle |

---

## Project Structure

```
zomato-microservice/
├── api-gateway/
│   ├── .env
│   └── src/server.js
├── postman/
│   ├── Zomato Microservices API Testing.postman_collection.json
│   └── Zomato Local.postman_environment.json
└── services/
    ├── user-order-service/
    │   ├── .env
    │   └── src/
    │       ├── config/db.js
    │       ├── controllers/ (authController.js, orderController.js)
    │       ├── middleware/auth.js
    │       ├── rabbitmq/ (connection.js, consumer.js, publisher.js)
    │       ├── routes/ (authRoutes.js, orderRoutes.js)
    │       └── server.js
    ├── restaurant-service/
    │   ├── .env
    │   └── src/
    │       ├── config/db.js
    │       ├── controllers/ (restaurantController.js, foodController.js)
    │       ├── models/ (Restaurant.js, Food.js)
    │       ├── rabbitmq/ (connection.js, consumer.js)
    │       ├── routes/ (restaurantRoutes.js, foodRoutes.js)
    │       └── server.js
    └── delivery-service/
        ├── .env
        └── src/
            ├── config/db.js
            ├── controllers/deliveryController.js
            ├── middleware/auth.js
            ├── models/ (DeliveryBoy.js, DeliveryTask.js)
            ├── rabbitmq/ (connection.js, consumer.js, publisher.js)
            ├── routes/deliveryRoute.js
            └── index.js
```

---

## Prerequisites

- **Node.js** (v18+ recommended, uses native `fetch`)
- **PostgreSQL** running locally on port `5432` with database `zomato_users`
- **MongoDB** (MongoDB Atlas URI configured in `.env`)
- **RabbitMQ** (CloudAMQP URL configured in `.env`)

---

## Environment Variables

Each service has its own `.env` file:

- **`api-gateway/.env`**
  - `PORT=4000`
  - `USER_ORDER_SERVICE_URL=http://localhost:5001`
  - `RESTAURANT_SERVICE_URL=http://localhost:5002`
  - `DELIVERY_SERVICE_URL=http://localhost:5003`

- **`services/user-order-service/.env`**
  - `PORT=5001`
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`
  - `JWT_SECRET`
  - `RABBITMQ_URL`

- **`services/restaurant-service/.env`**
  - `PORT=5002`
  - `MONGO_URI`
  - `RABBITMQ_URL`

- **`services/delivery-service/.env`**
  - `PORT=5003`
  - `MONGO_URI`
  - `JWT_SECRET`
  - `RESTAURANT_SERVICE_URL=http://localhost:5002`
  - `RABBITMQ_URL`

---

## Installation & Running

Install dependencies in each directory:

```bash
cd api-gateway && npm install
cd ../services/user-order-service && npm install
cd ../restaurant-service && npm install
cd ../delivery-service && npm install
```

Start all 4 services (in separate terminals):

```bash
# Terminal 1 - API Gateway
cd api-gateway && npm start

# Terminal 2 - User & Order Service
cd services/user-order-service && npm start

# Terminal 3 - Restaurant Service
cd services/restaurant-service && npm start

# Terminal 4 - Delivery Service
cd services/delivery-service && npm start
```

Use `npm run dev` in any service to run with `nodemon`.

---

## Postman Collection & API Docs

- **Online API Docs:** https://dhruv-ozha-s-team.docs.buildwithfern.com/
- **Collection:** `postman/Zomato Microservices API Testing.postman_collection.json`
- **Environment:** `postman/Zomato Local.postman_environment.json`

### Setup in Postman
1. Import both JSON files from the `postman/` folder into Postman.
2. Select the **Zomato Local** environment and set the service URLs:
   - `baseUrl`: `http://localhost:4000`
   - `userServiceUrl`: `http://localhost:5001`
   - `restaurantServiceUrl`: `http://localhost:5002`
   - `deliveryServiceUrl`: `http://localhost:5003`
3. Tokens and IDs (`userToken`, `riderToken`, `customerEmail`, `riderEmail`, `restaurantId`, `foodId`, `orderId`, `taskId`) are populated as you run the folders in order:
   1. **Health Checks** — Gateway (`:4000`) + all 3 services (`:5001`, `:5002`, `:5003`)
   2. **Customer Authentication** — Register & login customer
   3. **Restaurant Service** — Create/list restaurants and add/list food items
   4. **Order Service** — Create, list, get, and cancel orders
   5. **Rider Authentication** — Register, login, profile, go online, check status
   6. **Delivery Service** — Create delivery request → accept → start pickup → arrive at restaurant → confirm pickup → start delivery → arrive at customer → verify order status

---

## API Reference (via Gateway `http://localhost:4000`)

### Health Checks
- `GET /health` — API Gateway (also available directly on `:5001/health`, `:5002/health`, `:5003/health`)

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Body |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | `{ name, email, password }` |
| `POST` | `/api/auth/login` | No | `{ email, password }` |

### Orders (`/api/orders`)
All routes require `Authorization: Bearer <user_token>`.
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/orders` | Create order `{ restaurantId, items, totalAmount, deliveryAddress }` |
| `GET` | `/api/orders` | List logged-in user's orders |
| `GET` | `/api/orders/:id` | Get single order by ID |
| `PATCH` | `/api/orders/:id/cancel` | Cancel a `PLACED` order |

### Restaurants & Menu (`/api/restaurants`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/restaurants` | Create restaurant `{ name, address }` |
| `GET` | `/api/restaurants` | List all restaurants |
| `GET` | `/api/restaurants/:id` | Get restaurant by ID |
| `POST` | `/api/restaurants/:restaurantId/foods` | Add food item `{ name, price }` |
| `GET` | `/api/restaurants/:restaurantId/foods` | List food items for a restaurant |

### Delivery & Riders (`/api/riders` or `/api/delivery-boys`)
Protected routes require `Authorization: Bearer <rider_token>`.
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/riders/register` | No | Register rider `{ name, email, password, phone }` |
| `POST` | `/api/riders/login` | No | Login rider `{ email, password }` |
| `POST` | `/api/riders/logout` | Yes | Invalidate current token & set `offline` |
| `GET` | `/api/riders/profile` | Yes | Get rider profile |
| `PATCH` | `/api/riders/status/online` | Yes | Set availability to `online` |
| `PATCH` | `/api/riders/status/offline` | Yes | Set availability to `offline` |
| `GET` | `/api/riders/status` | Yes | Get current availability & `activeTask` |
| `GET` | `/api/riders/orders/current` | Yes | Get rider's active `DeliveryTask` |
| `POST` | `/api/riders/delivery/request` | No | Offer delivery task `{ deliveryBoyId?, orderId, restaurantId, pickupAddress, deliveryAddress, items? }` |
| `POST` | `/api/riders/delivery/:taskId/accept` | Yes | Accept offered task |
| `POST` | `/api/riders/delivery/:taskId/reject` | Yes | Decline offered task |
| `POST` | `/api/riders/delivery/:taskId/cancel` | No | Cancel task & free rider |
| `PATCH` | `/api/riders/delivery/:taskId/start-pickup` | Yes | `accepted` → `picking_up` |
| `PATCH` | `/api/riders/delivery/:taskId/arrive-restaurant` | Yes | `picking_up` → `arrived_at_restaurant` |
| `PATCH` | `/api/riders/delivery/:taskId/confirm-pickup` | Yes | `arrived_at_restaurant` → `picked_up` |
| `PATCH` | `/api/riders/delivery/:taskId/start-delivery` | Yes | `picked_up` → `out_for_delivery` |
| `PATCH` | `/api/riders/delivery/:taskId/arrive-customer` | Yes | `out_for_delivery` → `delivered` (frees rider) |

---

## Event-Driven Flow (RabbitMQ)

1. **Order Created (`order.created`)**: Published by `user-order-service` → consumed by `delivery-service`, which finds an `online` rider with no `activeTask`, fetches the restaurant's address from `restaurant-service`, and creates an `offered` `DeliveryTask`.
2. **Order Cancelled (`order.cancelled`)**: Published by `user-order-service` → consumed by `delivery-service` to cancel any active task and free the rider.
3. **Delivery Status Events**: Published by `delivery-service` → consumed by `user-order-service` to update PostgreSQL order status:
   - `delivery.accepted` → `RIDER_ASSIGNED`
   - `delivery.picked_up` → `PICKED_UP`
   - `delivery.out_for_delivery` → `OUT_FOR_DELIVERY`
   - `delivery.delivered` → `DELIVERED`
   - `delivery.cancelled` → `PLACED`
