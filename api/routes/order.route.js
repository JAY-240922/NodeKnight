import express from "express";
import { verifyToken } from "../middleware/jwt.js";
import { getOrders, intent, confirm, markComplete, verifyRazorpay } from "../controllers/order.controller.js";

const router = express.Router();

router.get("/", verifyToken, getOrders);
router.post("/create-payment-intent/:id", verifyToken, intent);
router.post("/verify", verifyToken, verifyRazorpay);
router.put("/", verifyToken, confirm);
router.put("/:id/complete", verifyToken, markComplete);

export default router;
