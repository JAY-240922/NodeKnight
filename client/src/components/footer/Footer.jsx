import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Footer.scss";

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) {
      return false;
    }

    // Use modern scrollIntoView with smooth behavior
    // The scroll-margin-top CSS property handles the header offset
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    
    // Add highlight animation
    target.classList.add("highlight-target");
    window.setTimeout(() => target.classList.remove("highlight-target"), 1800);
    return true;
  };

  const handleScrollTo = (event, id) => {
    event.preventDefault();

    if (location.pathname === "/" && scrollToSection(id)) {
      window.history.replaceState(null, "", `/#${id}`);
      return;
    }

    navigate("/", { state: { scrollTo: id } });
  };

  return (
    <div className="footer">
      <div className="container">
        <div className="top">
          <div className="item">
            <h2>Categories</h2>
            <span>Graphics & Design</span>
            <span>Digital Marketing</span>
            <span>Writing & Translation</span>
            <span>Video & Animation</span>
            <span>Music & Audio</span>
            <span>Programming & Tech</span>
          </div>
          <div className="item">
            <h2>How it Works</h2>
            <a href="/#contract" onClick={(e) => handleScrollTo(e, "contract")}>Contract & Sign</a>
            <a href="/#deposit" onClick={(e) => handleScrollTo(e, "deposit")}>Deposit Funds</a>
            <a href="/#upload-proof" onClick={(e) => handleScrollTo(e, "upload-proof")}>Upload Proof</a>
            <a href="/#verification" onClick={(e) => handleScrollTo(e, "verification")}>Verification</a>
            <a href="/#review" onClick={(e) => handleScrollTo(e, "review")}>Review & Approve</a>
            <a href="/#released" onClick={(e) => handleScrollTo(e, "released")}>Payment Released</a>
          </div>
          <div className="item">
            <h2>About</h2>
            <a href="/privacy-policy.html" target="_blank" rel="noreferrer">Privacy Policy</a>
            <a href="/terms-of-service.html" target="_blank" rel="noreferrer">Terms of Service</a>
          </div>
          <div className="item">
            <h2>Support</h2>
            <a href="/escraze-help.html">Help & Support</a>
            <a href="/escraze-trust.html">Trust & Safety</a>
          </div>
        </div>
        <hr />
        <div className="bottom">
          <div className="left">
            <h2>Escraze</h2>
          </div>
          <div className="right">
            <div className="social">
              <img className="social-icon twitter" src="/img/twitter.png" alt="Twitter" />
              <img className="social-icon facebook" src="/img/facebook.png" alt="Facebook" />
              <img className="social-icon linkedin" src="/img/linkedin.png" alt="LinkedIn" />
              <img className="social-icon pinterest" src="/img/pinterest.png" alt="Pinterest" />
              <img className="social-icon instagram" src="/img/instagram.png" alt="Instagram" />
            </div>
            <div className="link">
              <img src="/img/language.png" alt="" />
              <span>English</span>
            </div>
            <div className="link">
              <span style={{ fontSize: "20px" }}>₹</span>
              <span>INR</span>
            </div>
            <img src="/img/accessibility.png" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
