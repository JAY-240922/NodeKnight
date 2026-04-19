import User from "../models/user.model.js";
import Client from "../models/client.model.js";
import Freelancer from "../models/freelancer.model.js";
import createError from "../utils/createError.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const register = async (req, res, next) => {
  try {
    const hash = bcrypt.hashSync(req.body.password, 5);
    const newUser = new User({
      username: req.body.username,
      email: req.body.email,
      password: hash,
      img: req.body.img,
      country: req.body.country,
      isSeller: req.body.isSeller,
      desc: req.body.desc,
    });

    const savedUser = await newUser.save();

    if (req.body.isSeller) {
      const newFreelancer = new Freelancer({
        user: savedUser._id,
        primarySkill: req.body.primarySkill,
        experienceLevel: req.body.experienceLevel,
        skills: req.body.skills ? req.body.skills.split(",").map(skill => skill.trim()) : [],
        portfolioLink: req.body.portfolioLink,
        preferredProjectBudget: req.body.budgetRange,
        bio: req.body.desc,
      });
      await newFreelancer.save();
    } else {
      const newClient = new Client({
        user: savedUser._id,
        accountType: req.body.accountType,
        companyName: req.body.companyName,
        industry: req.body.industry,
        typicalProjectBudget: req.body.budgetRange,
        hiringFrequency: req.body.hiringFrequency,
        workDescription: req.body.projectDescription,
      });
      await newClient.save();
    }

    res.status(201).send("User has been created.");
  } catch (err) {
    next(err);
  }
};
export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.body.username });

    if (!user) return next(createError(404, "User not found!"));

    const isCorrect = bcrypt.compareSync(req.body.password, user.password);
    if (!isCorrect)
      return next(createError(400, "Wrong password or username!"));

    const jwtKey = process.env.JWT_KEY || "escraze-default-key";
    if (!process.env.JWT_KEY) {
      console.warn("WARNING: JWT_KEY env variable is not set. Using default JWT key.");
    }
    const token = jwt.sign(
      {
        id: user._id,
        isSeller: user.isSeller,
      },
      jwtKey
    );

    const { password, ...info } = user._doc;
    res
      .cookie("accessToken", token, {
        httpOnly: true,
      })
      .status(200)
      .send(info);
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res) => {
  res
    .clearCookie("accessToken", {
      sameSite: "none",
      secure: true,
    })
    .status(200)
    .send("User has been logged out.");
};
