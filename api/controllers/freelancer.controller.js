import Freelancer from "../models/freelancer.model.js";
import createError from "../utils/createError.js";

export const getFreelancers = async (req, res, next) => {
  try {
    const freelancers = await Freelancer.find()
      .populate("user", "username profilePicture country email createdAt")
      .sort({ createdAt: -1 });
    res.status(200).send(freelancers);
  } catch (err) {
    next(err);
  }
};

export const getFreelancer = async (req, res, next) => {
  try {
    const freelancer = await Freelancer.findById(req.params.id).populate(
      "user",
      "username profilePicture country email createdAt"
    );
    if (!freelancer) return next(createError(404, "Freelancer not found."));
    res.status(200).send(freelancer);
  } catch (err) {
    next(err);
  }
};
