import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initDB } from "./config/db.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8004;

app.use(cors());
app.use(express.json());

// Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "order-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// Order Routes
app.use("/api/orders", orderRoutes);

const startServer = async () => {
  try {
    await initDB();
    await connectRabbitMQ();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Order Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start Order Service:", error.message);
    process.exit(1);
  }
};

startServer();
