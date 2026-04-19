import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Orders.scss";
import { useQuery } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";

const Orders = () => {
  const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

  const navigate = useNavigate();
  const { isLoading, error, data } = useQuery({
    queryKey: ["orders"],
    queryFn: () =>
      newRequest.get(`/orders`).then((res) => {
        return res.data;
      }),
  });

  const handleContact = async (order) => {
    const sellerId = order.sellerId;
    const buyerId = order.buyerId;
    const id = sellerId + buyerId;

    try {
      const res = await newRequest.get(`/conversations/single/${id}`);
      navigate(`/message/${res.data.id}`);
    } catch (err) {
      if (err.response.status === 404) {
        const res = await newRequest.post(`/conversations/`, {
          to: currentUser.seller ? buyerId : sellerId,
        });
        navigate(`/message/${res.data.id}`);
      }
    }
  };
  return (
    <div className="orders">
      {isLoading ? (
        "loading"
      ) : error ? (
        <div style={{ padding: "50px", color: "red", textAlign: "center" }}>
          <h2>Error Occurred</h2>
          <p>{typeof error?.response?.data === 'string' ? error.response.data : error?.message || "Unknown error"}</p>
        </div>
      ) : (
        <div className="container">
          <div className="title" style={{ marginBottom: "20px" }}>
            <h1>Current Projects</h1>
          </div>
          <table style={{ marginBottom: "50px" }}>
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Price</th>
              <th>Contact</th>
            </tr>
            {data.filter(order => !order.isCompleted).map((order) => (
              <tr key={order._id}>
                <td>
                  <img className="image" src={order.img} alt="" />
                </td>
                <td>{order.title}</td>
                <td>{order.price}</td>
                <td>
                  {!currentUser.isSeller && !order.isCompleted ? (
                    <button 
                      onClick={async () => {
                        const rating = prompt("Project Complete! Rate this freelancer from 1 to 5 stars:");
                        if (rating && !isNaN(rating) && rating >= 1 && rating <= 5) {
                          try {
                            await newRequest.put(`/orders/${order._id}/complete`);
                            await newRequest.post("/reviews", { gigId: order.gigId, star: Number(rating), desc: "Client Rating Upon Completion" });
                            alert("Project completed and review submitted securely!");
                            window.location.reload();
                          } catch (err) {
                            console.error(err);
                            alert("Failed to submit rating.");
                          }
                        } else if (rating) {
                          alert("Invalid rating. Must be between 1 and 5.");
                        }
                      }}
                      style={{ background: "#10b981", color: "white", padding: "6px 12px", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.8rem" }}
                    >
                      Complete & Rate
                    </button>
                  ) : (
                    <img
                      className="message"
                      src="./img/message.png"
                      alt=""
                      onClick={() => handleContact(order)}
                    />
                  )}
                </td>
              </tr>
            ))}
            {data.filter(order => !order.isCompleted).length === 0 && (
              <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>No active projects found.</td></tr>
            )}
          </table>

          <div className="title" style={{ marginBottom: "20px" }}>
            <h1>Past Projects</h1>
          </div>
          <table>
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Price</th>
              <th>Contact</th>
            </tr>
            {data.filter(order => order.isCompleted).map((order) => (
              <tr key={order._id}>
                <td>
                  <img className="image" src={order.img} alt="" style={{ opacity: 0.5 }} />
                </td>
                <td style={{ color: "grey" }}>{order.title}</td>
                <td style={{ color: "grey" }}>{order.price}</td>
                <td>
                  <img
                    className="message"
                    src="./img/message.png"
                    alt=""
                    onClick={() => handleContact(order)}
                  />
                </td>
              </tr>
            ))}
            {data.filter(order => order.isCompleted).length === 0 && (
              <tr><td colSpan="4" style={{ textAlign: "center", padding: "20px" }}>No completed projects yet.</td></tr>
            )}
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
