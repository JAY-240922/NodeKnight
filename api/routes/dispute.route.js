import express from "express";
import { verifyToken } from "../middleware/jwt.js";
import { getDispute, addMessage } from "../controllers/dispute.controller.js";

const router = express.Router();

router.get("/:contractTitle", verifyToken, getDispute);
router.post("/:contractTitle", verifyToken, addMessage);

export default router;
