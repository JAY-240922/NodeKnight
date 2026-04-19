import express from "express";
import { Client } from "../models/index.js";

const router = express.Router();

// GET all clients
router.get("/", async (req, res) => {
  try {
    const clients = await Client.find()
      .populate("user", "username email profilePicture country createdAt");
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single client
router.get("/:id", async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate("user", "username email profilePicture country createdAt");
    if (!client) return res.status(404).json({ error: "Not found" });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
