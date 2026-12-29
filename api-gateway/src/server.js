import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());

// Gateway Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "api-gateway",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// Proxy Routes (Docker internal service names use kar rahe hain)
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL || "http://auth-service:8001/api/auth",
    changeOrigin: true,
  }),
);

app.use(
  "/api/products",
  createProxyMiddleware({
    target:
      process.env.PRODUCT_SERVICE_URL ||
      "http://product-service:8002/api/products",
    changeOrigin: true,
  }),
);

app.use(
  "/api/cart",
  createProxyMiddleware({
    target: process.env.CART_SERVICE_URL || "http://cart-service:8003/api/cart",
    changeOrigin: true,
  }),
);

app.use(
  "/api/orders",
  createProxyMiddleware({
    target:
      process.env.ORDER_SERVICE_URL || "http://order-service:8004/api/orders",
    changeOrigin: true,
  }),
);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API Gateway running on port ${PORT}`);
});
