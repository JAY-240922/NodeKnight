import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./Home.scss";
import Featured from "../../components/featured/Featured";
import HowItWorks from "../../components/howItWorks/HowItWorks";
import {
  Lock,
  FileCheck,
  Shield,
  DollarSign,
  Clock,
  Handshake,
} from "lucide-react";

function Home() {
  const location = useLocation();

  useEffect(() => {
    const scrollToSection = (id) => {
      if (!id) {
        return () => {};
      }

      let highlightTimeout;
      let retryTimeout;

      const attemptScroll = () => {
        const target = document.getElementById(id);
        if (!target) {
          retryTimeout = window.setTimeout(attemptScroll, 100);
          return;
        }

        // Use modern scrollIntoView with smooth behavior
        // The scroll-margin-top CSS property handles the header offset
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        // Add highlight animation
        target.classList.add("highlight-target");
        highlightTimeout = window.setTimeout(() => {
          target.classList.remove("highlight-target");
        }, 1800);
      };

      window.requestAnimationFrame(attemptScroll);

      return () => {
        window.clearTimeout(retryTimeout);
        window.clearTimeout(highlightTimeout);
      };
    };

    const id = location.state?.scrollTo || location.hash.replace("#", "");
    if (!id) {
      return;
    }

    const cleanup = scrollToSection(id);

    if (location.state?.scrollTo) {
      window.history.replaceState(null, "", `/#${id}`);
    }

    return cleanup;
  }, [location.hash, location.state]);

  const features = [
    {
      icon: Lock,
      title: "Secure Payments",
      description: "Clients deposit first. No unpaid work.",
    },
    {
      icon: FileCheck,
      title: "Proof of Work",
      description: "SHA-256 ensures work existed before payment.",
    },
    {
      icon: Shield,
      title: "Smart Disputes",
      description: "AI-powered fast and fair resolution.",
    },
    {
      icon: DollarSign,
      title: "Zero Platform Fees",
      description: "Freelancers keep full earnings.",
    },
    {
      icon: Clock,
      title: "Ghost Shield",
      description: "Auto-release if client doesn't respond.",
    },
    {
      icon: Handshake,
      title: "Built on Trust",
      description: "Transparent workflow for both sides.",
    },
  ];
  return (
    <div className="home">
      <Featured />
      <HowItWorks />
      <div className="features dark">
        <div className="features-wrapper">
          <div className="features-section">
            {/* Header */}
            <div className="features-header">
              <h1>Why Escraze is Different</h1>
              <p>Secure. Transparent. Built for real freelancers.</p>
            </div>

            {/* Features Grid */}
            <div className="features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="feature-card">
                    <div className="feature-icon">
                      <Icon size={32} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Highlight Card */}
          <div className="highlight-card">
            <div className="highlight-content">
              <p>We don't just hold payments — we protect your work.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
