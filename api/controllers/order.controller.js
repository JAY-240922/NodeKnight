import createError from "../utils/createError.js";
import Order from "../models/order.model.js";
import Gig from "../models/gig.model.js";
import Razorpay from "razorpay";
import crypto from "crypto";

export const intent = async (req, res, next) => {
  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const gig = await Gig.findById(req.params.id);

    // Create an order in Razorpay
    const options = {
      amount: gig.price * 100, // amount in smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_${req.params.id}`
    };

    const order = await razorpay.orders.create(options);

    const newOrder = new Order({
      gigId: gig._id,
      img: gig.cover,
      title: gig.title,
      buyerId: req.userId,
      sellerId: gig.userId,
      price: gig.price,
      payment_intent: order.id, // Store the razorpay order_id here for tracking
    });

    await newOrder.save();

    res.status(200).send({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (err) {
    console.error("Razorpay Intent Error:", err);
    next(err);
  }
};

export const verifyRazorpay = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment is verified, find the order and mark it as completed
      const order = await Order.findOneAndUpdate(
        { payment_intent: razorpay_order_id },
        { $set: { isCompleted: true } },
        { new: true }
      );
      
      return res.status(200).send({ message: "Payment verified successfully", order });
    } else {
      return res.status(400).send("Invalid signature sent!");
    }
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      ...(req.isSeller ? { sellerId: req.userId } : { buyerId: req.userId })
    });

    res.status(200).send(orders);
  } catch (err) {
    next(err);
  }
};

export const confirm = async (req, res, next) => {
  try {
    const orders = await Order.findOneAndUpdate(
      {
        payment_intent: req.body.payment_intent,
      },
      {
        $set: {
          isCompleted: true,
        },
      }
    );

    res.status(200).send("Order has been confirmed.");
  } catch (err) {
    next(err);
  }
};

export const markComplete = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { isCompleted: true } },
      { new: true }
    );
    res.status(200).send(order);
  } catch (err) {
    next(err);
  }
};
