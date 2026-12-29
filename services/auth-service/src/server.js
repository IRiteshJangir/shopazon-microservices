import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo-auth:27017/auth_db";

app.use(cors());
app.use(express.json());

// Health Check Route (Docker aur API Gateway isse check karenge)
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "auth-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// Auth Routes
app.use("/api/auth", authRoutes);

// MongoDB Connection & Server Start
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Auth Service connected to MongoDB successfully");
    app.listen(PORT, () => {
      console.log(`Auth Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
