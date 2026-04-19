import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import "./Navbar.scss";

function Navbar() {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);

  const { pathname } = useLocation();

  const isActive = () => {
    window.scrollY > 0 ? setActive(true) : setActive(false);
  };

  useEffect(() => {
    window.addEventListener("scroll", isActive);
    return () => {
      window.removeEventListener("scroll", isActive);
    };
  }, []);

  const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await newRequest.post("/auth/logout");
    } catch (err) {
      console.log(err);
    } finally {
      sessionStorage.removeItem("currentUser");
      sessionStorage.removeItem("accessToken");
      setOpen(false);
      navigate("/");
    }
  };

  return (
    <div className={active || pathname !== "/" ? "navbar active" : "navbar"}>
      <div className="container">
        <div className="logo">
          <Link className="link" to="/">
            <span className="text">Escraze</span>
          </Link>
        </div>
        <div className="links">
          <Link to="/" className={pathname === "/" ? "nav-link active" : "nav-link"}>
            Explore
          </Link>
          {(!currentUser || currentUser.isSeller) && (
            <Link to="/clients" className={pathname.startsWith("/clients") ? "nav-link active" : "nav-link"}>
              Clients
            </Link>
          )}
          {(!currentUser || !currentUser.isSeller) && (
            <Link to="/freelancers" className={pathname.startsWith("/freelancers") ? "nav-link active" : "nav-link"}>
              Freelancers
            </Link>
          )}
          {currentUser && (
            <Link 
              to={currentUser.isSeller ? "/freelancer-dashboard" : "/client-dashboard"} 
              className={pathname.includes("dashboard") ? "nav-link active" : "nav-link"}
            >
              Dashboard
            </Link>
          )}
          {currentUser ? (
            <div className="user">
              <img
                src={currentUser.img || "/img/noavatar.jpg"}
                alt=""
              />
              <span>{currentUser?.username}</span>
            </div>
          ) : (
            <>
              <Link to="/login" className="link">Login</Link>
              <Link className="link" to="/register">
                <button>Join</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Navbar;
