import Client from "../models/client.model.js";
import createError from "../utils/createError.js";

export const getClients = async (req, res, next) => {
  try {
    const clients = await Client.find()
      .populate("user", "username profilePicture country email createdAt")
      .sort({ createdAt: -1 });
    res.status(200).send(clients);
  } catch (err) {
    next(err);
  }
};

export const getClient = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id).populate(
      "user",
      "username profilePicture country email createdAt"
    );
    if (!client) return next(createError(404, "Client not found."));
    res.status(200).send(client);
  } catch (err) {
    next(err);
  }
};
