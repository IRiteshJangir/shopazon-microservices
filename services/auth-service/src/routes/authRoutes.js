import express from "express";
import {
  registerUser,
  loginUser,
  getProfile,
} from "../controllers/authController.js";
import { protect, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);

// Admin test route
router.get("/admin-check", protect, authorizeRoles("admin"), (req, res) => {
  res.status(200).json({ message: "Welcome Admin!", user: req.user });
});

export default router;
