import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRoute from "./routes/user.route.js";
import gigRoute from "./routes/gig.route.js";
import orderRoute from "./routes/order.route.js";
import conversationRoute from "./routes/conversation.route.js";
import messageRoute from "./routes/message.route.js";
import reviewRoute from "./routes/review.route.js";
import authRoute from "./routes/auth.route.js";
import clientsRoute from "./routes/clients.js";
import freelancersRoute from "./routes/freelancers.js";
import disputeRoute from "./routes/dispute.route.js";
import paymentRoute from "./routes/payment.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();
dotenv.config();
mongoose.set("strictQuery", true);

const connect = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGO || "mongodb://127.0.0.1:27017/escraze";
    if (!process.env.MONGO_URI && !process.env.MONGO) {
      console.warn("WARNING: MONGO_URI/MONGO env variable is not set. Falling back to local MongoDB at", mongoUri);
    }
    await mongoose.connect(mongoUri);
    console.log("Connected to mongoDB!");
  } catch (error) {
    console.log(error);
  }
};

app.use(cors({ origin: /^http:\/\/(localhost|127\.0\.0\.1):\d+$/, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/clients", clientsRoute);
app.use("/api/freelancers", freelancersRoute);
app.use("/api/gigs", gigRoute);
app.use("/api/orders", orderRoute);
app.use("/api/conversations", conversationRoute);
app.use("/api/messages", messageRoute);
app.use("/api/reviews", reviewRoute);
app.use("/api/disputes", disputeRoute);
app.use("/api/payment", paymentRoute);

app.use((err, req, res, next) => {
  console.error("Express Error:", err);
  const errorStatus = err.status || 500;
  const errorMessage = err.message || "Something went wrong!";

  return res.status(errorStatus).send(errorMessage);
});

app.listen(8800, () => {
  connect();
  console.log("Backend server is running!");
});
