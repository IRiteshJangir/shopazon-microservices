import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Customer routes
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);

// Admin only routes
router.get("/", authorizeRoles("admin"), getAllOrders);
router.patch("/:id/status", authorizeRoles("admin"), updateOrderStatus);

export default router;
