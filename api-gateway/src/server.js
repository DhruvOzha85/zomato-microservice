const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());

app.get("/health", (req, res) => {
  res.json({
    service: "api-gateway",
    status: "OK"
  });
});

const USER_ORDER_SERVICE_URL =
  process.env.USER_ORDER_SERVICE_URL || "http://localhost:5001";
const RESTAURANT_SERVICE_URL =
  process.env.RESTAURANT_SERVICE_URL || "http://localhost:5002";
const DELIVERY_SERVICE_URL =
  process.env.DELIVERY_SERVICE_URL || "http://localhost:5003";

const proxyTo = (target, pathFilter, label) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathFilter,
    on: {
      error: (err, req, res) => {
        console.error(`${label} proxy error:`, err.message);
        if (!res.headersSent) {
          res.status(502).json({
            message: `${label} service unavailable`,
            error: err.message
          });
        }
      }
    }
  });

app.use(proxyTo(USER_ORDER_SERVICE_URL, ["/api/auth", "/api/orders"], "User/Order"));
app.use(proxyTo(RESTAURANT_SERVICE_URL, "/api/restaurants", "Restaurant"));
app.use(proxyTo(DELIVERY_SERVICE_URL, ["/api/riders", "/api/delivery-boys"], "Delivery"));

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
