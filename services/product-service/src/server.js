import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8002;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://mongo-product:27017/product_db";

app.use(cors());
app.use(express.json());

// Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "product-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// Product Routes
app.use("/api/products", productRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Product Service connected to MongoDB successfully");
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Product Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
