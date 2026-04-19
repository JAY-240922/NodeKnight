import React, { useEffect, useState } from "react";
import "./Pay.scss";
import newRequest from "../../utils/newRequest";
import { useParams, useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, CreditCard } from "lucide-react";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const Pay = () => {
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState("INR");
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await newRequest.post(
          `/orders/create-payment-intent/${id}`
        );
        setOrderId(res.data.id);
        setAmount(res.data.amount);
        setCurrency(res.data.currency);
      } catch (err) {
        console.log("Error creating razorpay order:", err);
      }
    };
    fetchOrder();
  }, [id]);

  const handlePayment = async () => {
    setLoading(true);
    const res = await loadRazorpayScript();

    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      setLoading(false);
      return;
    }

    const options = {
      key: "rzp_test_SdiqN1RFu2K0KZ", // Enter the Key ID generated from the Dashboard
      amount: amount, 
      currency: currency,
      name: "Escraze Escrow",
      description: "Secure Escrow Payment",
      image: "https://i.ibb.co/vz1QJd0/escraze-logo.png",
      order_id: orderId,
      handler: async function (response) {
        try {
          const verifyUrl = `/orders/verify`;
          const { data } = await newRequest.post(verifyUrl, {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (data.message === "Payment verified successfully") {
            navigate("/success"); // Redirect to success page
          }
        } catch (error) {
          console.error("Signature verification failed:", error);
          alert("Payment verification failed! Please contact support.");
        }
      },
      prefill: {
        name: "Test Client",
        email: "client@escraze.com",
        contact: "9999999999",
      },
      notes: {
        address: "Escraze Corporate Office",
      },
      theme: {
        color: "#996B4F",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
    
    // reset loading after a short delay since modal covers screen
    setTimeout(() => {
        setLoading(false);
    }, 1000);
  };

  return (
    <div className="pay">
      <div className="pay-container">
        <div className="pay-left">
          <div className="secure-badge">
            <ShieldCheck size={24} />
            <span>Escrow Protected Payment</span>
          </div>
          <h1>Finalize your contract</h1>
          <p>
            Your funds will be held securely in escrow. They are only released to the freelancer once the deliverables are matched with the agreed cryptographically hashed baseline.
          </p>

          <div className="trust-points">
            <div className="point">
               <Lock size={20} />
               <span>End-to-End Encrypted via Razorpay</span>
            </div>
            <div className="point">
               <CreditCard size={20} />
               <span>UPI, Cards, and Netbanking supported</span>
            </div>
          </div>
        </div>

        <div className="pay-right">
            <div className="checkout-card">
              <h3>Order Summary</h3>
              <div className="checkout-details">
                <div className="detail-row">
                  <span>Contract Amount</span>
                  <span>{currency} {(amount / 100).toFixed(2)}</span>
                </div>
                <div className="detail-row">
                  <span>Escrow Fee (0.00%)</span>
                  <span>{currency} 0.00</span>
                </div>
                <hr />
                <div className="detail-row total">
                  <span>Total Allocation</span>
                  <span>{currency} {(amount / 100).toFixed(2)}</span>
                </div>
              </div>
              
              <button 
                 className={`pay-button ${loading || !orderId ? "disabled" : ""}`} 
                 onClick={handlePayment} 
                 disabled={loading || !orderId}
              >
                {loading ? "Processing..." : "Pay Securely with Razorpay"}
              </button>
              
              <p className="checkout-footer">By confirming, you agree to Escraze Escrow Terms of Service.</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Pay;
