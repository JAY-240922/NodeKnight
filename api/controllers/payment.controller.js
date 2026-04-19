import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";

const razorpay = new Razorpay({
  key_id: "rzp_test_SdiqN1RFu2K0KZ",
  key_secret: "0ufhMtB7dUT1FcSP53PiGk8S",
});

export const createOrder = async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) return res.status(400).send("Invalid amount");

    const options = {
      amount: amount * 100, // amount in smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    if (!order) return res.status(500).send("Some error occured");

    // We can also create a pending Payment document here if desired, 
    // but the actual payment record happens upon verification.
    
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, amount, userId } = req.body;

    // Create our own signature to verify with the secret key
    const sign = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSign = crypto
      .createHmac("sha256", "0ufhMtB7dUT1FcSP53PiGk8S")
      .update(sign.toString())
      .digest("hex");

    if (razorpaySignature === expectedSign) {
      // Find the user to update their wallet balance
      const user = await User.findById(userId);
      if (!user) return res.status(404).send("User not found to credit balance!");

      // Payment is authentic. Save to db
      const newPayment = new Payment({
        userId,
        amount: Number(amount),
        currency: "INR",
        status: "success",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });

      await newPayment.save();

      // Update User Wallet
      user.walletBalance = (user.walletBalance || 0) + Number(amount);
      await user.save();

      return res.status(200).json({ message: "Payment verified successfully", walletBalance: user.walletBalance });
    } else {
      return res.status(400).json({ message: "Invalid signature sent!" });
    }
  } catch (error) {
    next(error);
  }
};
