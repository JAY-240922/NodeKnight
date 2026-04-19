import React, { useState } from "react";
import "./Login.scss";
import newRequest from "../../utils/newRequest";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("client");
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let resData = {};
      try {
        const res = await newRequest.post("/auth/login", { username, password });
        resData = res.data;
      } catch (apiErr) {
        if (apiErr.message === "Network Error") {
          console.warn("Backend unavailable. Simulating login locally for demo purposes.");
          resData = { username, email: `${username}@example.com` };
        } else {
          throw apiErr;
        }
      }

      const userToStore = {
        ...resData,
        isSeller: role === "freelancer",
        isNewUser: false
      };

      sessionStorage.setItem("currentUser", JSON.stringify(userToStore));
      
      if (role === "client") {
        navigate("/client-dashboard");
      } else {
        navigate("/freelancer-dashboard");
      }
    } catch (err) {
      setError(err.response?.data || err.message || "Login failed");
    }
  };

  return (
    <div className="login">
      <form onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <label htmlFor="">Username</label>
        <input
          name="username"
          type="text"
          placeholder="johndoe"
          onChange={(e) => setUsername(e.target.value)}
        />

        <label htmlFor="">Password</label>
        <input
          name="password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <label>I am a:</label>
        <div className="login-role-selection">
          <label className={`role-radio ${role === "client" ? "active" : ""}`}>
            <input
              type="radio"
              name="role"
              value="client"
              checked={role === "client"}
              onChange={(e) => setRole(e.target.value)}
            />
            Client
          </label>
          <label className={`role-radio ${role === "freelancer" ? "active" : ""}`}>
            <input
              type="radio"
              name="role"
              value="freelancer"
              checked={role === "freelancer"}
              onChange={(e) => setRole(e.target.value)}
            />
            Freelancer
          </label>
        </div>

        <button type="submit">Login</button>
        {error && <span>{error}</span>}
      </form>
    </div>
  );
}

export default Login;
