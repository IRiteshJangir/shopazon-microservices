import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectRedis } from "./config/redisClient.js";
import cartRoutes from "./routes/cartRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8003;

app.use(cors());
app.use(express.json());

// Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "cart-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// Cart Routes
app.use("/api/cart", cartRoutes);

const startServer = async () => {
  try {
    await connectRedis();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Cart Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Cart Service:", error.message);
    process.exit(1);
  }
};

startServer();
