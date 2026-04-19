import express from "express";
import { Freelancer } from "../models/index.js";

const router = express.Router();

// GET all freelancers
router.get("/", async (req, res) => {
  try {
    const freelancers = await Freelancer.find()
      .populate("user", "username email profilePicture country createdAt");
    res.json(freelancers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single freelancer
router.get("/:id", async (req, res) => {
  try {
    const freelancer = await Freelancer.findById(req.params.id)
      .populate("user", "username email profilePicture country createdAt");
    if (!freelancer) return res.status(404).json({ error: "Not found" });
    res.json(freelancer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
