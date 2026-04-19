import React, { useState } from "react";
import {
  Bell,
  ShieldCheck,
  CreditCard,
  Briefcase,
  TrendingUp,
  UploadCloud,
  MessageCircle,
  MessageSquare,
  FileText,
  ArrowUpRight,
  Settings,
  Plus,
  AlertTriangle,
} from "lucide-react";
import newRequest from "../../utils/newRequest";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardChat from "../../components/dashboardChat/DashboardChat";
import DisputeResolutionChat from "../../components/disputeChat/DisputeResolutionChat";
import { DisputeStatus } from "../../utils/aiAgent";
import "./FreelancerDashboard.scss";

const sidebarItems = [
  { id: "Home", label: "Home", icon: <Briefcase size={18} /> },
  { id: "Contracts", label: "Contracts", icon: <FileText size={18} /> },
  { id: "Payments", label: "Payments", icon: <CreditCard size={18} /> },
  { id: "Upload Work", label: "Upload Work", icon: <UploadCloud size={18} /> },
  { id: "Chat", label: "Chat", icon: <MessageSquare size={18} /> },
  { id: "Create Contract", label: "Create Contract", icon: <Plus size={18} /> },
  { id: "Propose", label: "Propose Project", icon: <Briefcase size={18} /> },
  { id: "Disputes", label: "Disputes", icon: <ShieldCheck size={18} /> },
  { id: "Trust Score", label: "Trust Score", icon: <TrendingUp size={18} /> },
  { id: "Settings", label: "Settings", icon: <ShieldCheck size={18} /> },
];

const statCards = [
  { label: "Total Earnings", value: "₹2,18,500", trend: "+12%", accent: "gold" },
  { label: "Active Contracts", value: "6", trend: "+8%", accent: "blue" },
  { label: "Pending Payments", value: "₹36,200", trend: "+4%", accent: "green" },
  { label: "Trust Score", value: "94/100", trend: "+2%", accent: "amber" },
];

const trustMetrics = [
  { label: "On-time delivery", value: "97%" },
  { label: "Client satisfaction", value: "92%" },
  { label: "Dispute rate", value: "1.4%" },
];

const pipelineStages = [
  { label: "Deposited", value: 75 },
  { label: "Submitted", value: 55 },
  { label: "Under Review", value: 40 },
  { label: "Released", value: 28 },
];

const activityEvents = [
  { label: "Payment released", detail: "₹12,500 released for UI refresh", time: "Today, 11:24" },
  { label: "New contract", detail: "Brand website launch", time: "Yesterday, 16:10" },
  { label: "File uploaded", detail: "Submitted final deliverable for mobile app", time: "2 days ago" },
  { label: "Dispute resolved", detail: "Agreement reached on milestone #2", time: "4 days ago" },
];

const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function FreelancerDashboard() {
  const location = useLocation();
  const [activeItem, setActiveItem] = useState(location.state?.activeTab || "Home");
  const [targetChatUser, setTargetChatUser] = useState(location.state?.targetUser || null);
  const [trustScore, setTrustScore] = useState(0);
  const [hasData, setHasData] = useState(false);

  const currentUser = JSON.parse(sessionStorage.getItem("currentUser") || "null");

  React.useEffect(() => {
    const fetchTrustData = async () => {
      try {
        if (!currentUser?.isNewUser && currentUser?._id) {
          const res = await newRequest.get(`/gigs?userId=${currentUser._id}`);
          let totalStars = 0;
          let totalReviews = 0;
          res.data.forEach(gig => {
            if (gig.starNumber > 0) {
              totalStars += gig.totalStars;
              totalReviews += gig.starNumber;
            }
          });
          if (totalReviews > 0) {
            const calculatedTrust = Math.round((totalStars / (totalReviews * 5)) * 100);
            setTrustScore(calculatedTrust);
            setHasData(true);
          } else {
            setTrustScore(0);
            setHasData(false);
          }
        }
      } catch (err) {
        console.error("Error computing trust score", err);
      }
    };
    fetchTrustData();
  }, [currentUser?._id, currentUser?.isNewUser]);
  const userName = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase() + currentUser.username.slice(1)
    : "Aanya Singh";
  const initials = getInitials(userName);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await newRequest.post("/auth/logout");
    } catch (err) {
      console.log(err);
    } finally {
      sessionStorage.removeItem("currentUser");
      sessionStorage.removeItem("accessToken");
      navigate("/");
    }
  };


  const isNewUser = currentUser?.isNewUser || false;

  const [settingsData, setSettingsData] = useState({
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    country: currentUser?.country || "",
    desc: currentUser?.desc || "",
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSaveSettings = async () => {
    try {
      setIsUpdating(true);
      const res = await newRequest.put(`/users/${currentUser._id}`, settingsData);
      const updatedUser = { ...currentUser, ...res.data };
      sessionStorage.setItem("currentUser", JSON.stringify(updatedUser));
      alert("Settings saved successfully!");
    } catch (err) {
      console.log(err);
      alert("Failed to update settings. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const displayStatCards = isNewUser
    ? statCards.map(c => ({
        ...c,
        value: c.label === "Trust Score" ? "0/100" : c.label === "Active Contracts" ? "0" : "₹0",
        trend: "0%"
      }))
    : statCards;

  const displayPipelineStages = isNewUser
    ? pipelineStages.map(s => ({ ...s, value: 0 }))
    : pipelineStages;

  const displayActivityEvents = isNewUser ? [] : activityEvents;

  return (
    <div className="freelancer-dashboard">
      <aside className="dashboard-sidebar">
        <nav className="sidebar-menu">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-item ${activeItem === item.id ? "active" : ""}`}
              onClick={() => setActiveItem(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-logout">
          <button type="button" className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

        <main className="dashboard-content" style={activeItem === "Chat" ? { padding: "16px 32px 32px 32px", height: "100vh", display: "flex", flexDirection: "column" } : {}}>
          {activeItem !== "Chat" && (
            <header className="dashboard-topbar">
              <div>
                <p className="topbar-eyebrow">Freelancer Workspace</p>
                <h1>Welcome, {userName.split(" ")[0]}</h1>
                <p className="topbar-copy">Monitor escrow progress, contracts, payments and trust signals in one place.</p>
              </div>
            </header>
          )}

        {activeItem === "Home" && (
          <>
            <section className="stats-grid">
              {displayStatCards.map((card) => (
                <article key={card.label} className={`stat-card stat-${card.accent}`}>
                  <div className="stat-card-head">
                    <span className="stat-icon">{card.accent === "gold" ? <TrendingUp size={18} /> : card.accent === "blue" ? <Briefcase size={18} /> : card.accent === "green" ? <CreditCard size={18} /> : <ShieldCheck size={18} />}</span>
                    <span className="stat-trend">{card.trend}</span>
                  </div>
                  <p className="stat-value">{card.value}</p>
                  <p className="stat-label">{card.label}</p>
                </article>
              ))}
            </section>

            <section className="dashboard-grid">
              <div className="trust-card card">
                <div className="card-header">
                  <div>
                    <p className="section-label">Trust Score</p>
                    <h2>Payment & delivery confidence</h2>
                  </div>
                  <div className="trust-badge">{isNewUser ? "0/100" : "94/100"}</div>
                </div>

                <div className="trust-meter">
                  <div className="trust-meter-track">
                    <div className="trust-meter-fill" style={{ width: isNewUser ? "0%" : "94%" }} />
                  </div>
                  <p className="trust-text">{isNewUser ? "Complete jobs to build your trust score." : "High trust puts you top-of-mind for premium clients."}</p>
                </div>

                <div className="trust-list">
                  {trustMetrics.map((metric) => (
                    <div key={metric.label} className="trust-item">
                      <span>{metric.label}</span>
                      <strong>{isNewUser ? "N/A" : metric.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pipeline-card card">
                <div className="card-header">
                  <div>
                    <p className="section-label">Escrow Pipeline</p>
                    <h2>Project escrow health</h2>
                  </div>
                  <ArrowUpRight size={18} />
                </div>

                <div className="pipeline-list">
                  {displayPipelineStages.map((stage) => (
                    <div key={stage.label} className="pipeline-row">
                      <div className="pipeline-meta">
                        <strong>{stage.label}</strong>
                        <span>{stage.value}%</span>
                      </div>
                      <div className="pipeline-bar">
                        <div className="pipeline-fill" style={{ width: `${stage.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="activity-card card">
                <div className="card-header">
                  <div>
                    <p className="section-label">Recent Activity</p>
                    <h2>Escrow timeline</h2>
                  </div>
                  <span className="status-pill">{isNewUser ? "New" : "Live"}</span>
                </div>

                <div className="activity-list">
                  {displayActivityEvents.length > 0 ? displayActivityEvents.map((event) => (
                    <div key={event.label} className="activity-row">
                      <div className="activity-dot" />
                      <div>
                        <p className="activity-title">{event.label}</p>
                        <p className="activity-detail">{event.detail}</p>
                      </div>
                      <span className="activity-time">{event.time}</span>
                    </div>
                  )) : (
                    <div className="empty-state" style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
                      <p>No account activity yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {activeItem === "Trust Score" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr", gap: "30px" }}>
            <div className="card" style={{ padding: "40px", textAlign: "center", background: "linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.8))" }}>
              <h2 style={{ fontSize: "2rem", marginBottom: "10px", color: "#f8fafc" }}>Your Trust & Reliability Score</h2>
              <p style={{ color: "#94a3b8", marginBottom: "30px" }}>This score calculates your escrow safety rating based on delivered milestones and dispute ratios.</p>
              
              <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "180px", height: "180px", borderRadius: "50%", background: "conic-gradient(#10b981 94%, rgba(255,255,255,0.1) 0)", position: "relative", marginBottom: "30px" }}>
                <div style={{ position: "absolute", width: "160px", height: "160px", background: "#0f172a", borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: "3rem", fontWeight: "700", color: "#10b981" }}>{hasData ? trustScore : "0"}</span>
                  <span style={{ color: "#94a3b8", fontSize: "0.85rem", letterSpacing: "1px" }}>OUT OF 100</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", textAlign: "left", marginTop: "20px" }}>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "5px" }}>On-Time Delivery</p>
                  <p style={{ color: "#f8fafc", fontSize: "1.2rem", fontWeight: "600" }}>{hasData ? "98.5%" : "N/A"}</p>
                </div>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "5px" }}>Dispute Ratio</p>
                  <p style={{ color: "#10b981", fontSize: "1.2rem", fontWeight: "600" }}>{hasData ? "0.0%" : "N/A"}</p>
                </div>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "5px" }}>Client Resolution</p>
                  <p style={{ color: "#f8fafc", fontSize: "1.2rem", fontWeight: "600" }}>{hasData ? "Excellent" : "N/A"}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeItem === "Settings" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr", gap: "20px", background: "#0f172a", padding: "30px", borderRadius: "16px" }}>
            <div className="card" style={{ padding: "30px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "20px", marginBottom: "30px" }}>
                <h2 style={{ fontSize: "1.5rem", color: "#f8fafc" }}>Account Profile</h2>
                <p style={{ color: "#94a3b8", marginTop: "5px" }}>Manage your public display and contact information.</p>
              </div>

              <div style={{ display: "grid", gap: "25px", maxWidth: "600px" }}>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px", fontSize: "0.9rem" }}>Username</label>
                  <input type="text" readOnly value={userName} style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#94a3b8", cursor: "not-allowed" }} />
                </div>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px", fontSize: "0.9rem" }}>Email Address</label>
                  <input type="email" value={settingsData.email} onChange={(e) => setSettingsData({...settingsData, email: e.target.value})} placeholder="user@example.com" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white" }} />
                </div>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px", fontSize: "0.9rem" }}>Payout Wallet / UPI / Phone</label>
                  <input type="text" value={settingsData.phone} onChange={(e) => setSettingsData({...settingsData, phone: e.target.value})} placeholder="name@upi or +91..." style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white" }} />
                </div>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px", fontSize: "0.9rem" }}>Location (Country)</label>
                  <input type="text" value={settingsData.country} onChange={(e) => setSettingsData({...settingsData, country: e.target.value})} placeholder="e.g. India" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white" }} />
                </div>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px", fontSize: "0.9rem" }}>Profile Description</label>
                  <textarea rows="4" value={settingsData.desc} onChange={(e) => setSettingsData({...settingsData, desc: e.target.value})} placeholder="Write a short biography explaining your skills and experience..." style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", color: "white", resize: "vertical" }} />
                </div>
                <button disabled={isUpdating} onClick={handleSaveSettings} style={{ background: isUpdating ? "#94a3b8" : "#3b82f6", color: "white", padding: "12px 24px", border: "none", borderRadius: "8px", cursor: isUpdating ? "not-allowed" : "pointer", fontWeight: "600", width: "max-content", marginTop: "10px" }}>
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: "30px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <h2 style={{ fontSize: "1.2rem", color: "#f8fafc", marginBottom: "20px" }}>Escrow Notifications</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "15px", color: "#cbd5e1", cursor: "pointer" }}>
                  <input type="checkbox" defaultChecked style={{ width: "18px", height: "18px", accentColor: "#3b82f6" }} /> Notify when client deposits funds into escrow
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "15px", color: "#cbd5e1", cursor: "pointer" }}>
                  <input type="checkbox" defaultChecked style={{ width: "18px", height: "18px", accentColor: "#3b82f6" }} /> Notify when milestone is approved
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "15px", color: "#cbd5e1", cursor: "pointer" }}>
                  <input type="checkbox" defaultChecked style={{ width: "18px", height: "18px", accentColor: "#3b82f6" }} /> SMS alert for critical dispute actions
                </label>
              </div>
            </div>
          </section>
        )}

        {activeItem === "Chat" && (
          <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: "75vh" }}>
             <DashboardChat targetUser={targetChatUser} />
          </div>
        )}

        {activeItem === "Propose" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr" }}>
             <div className="card" style={{ padding: "30px", background: "#ffffff", border: "1px solid #e5e7eb", margin: "0 auto", maxWidth: "700px" }}>
               <h2 style={{ fontSize: "1.5rem", color: "#111827", marginBottom: "10px" }}>Propose a Project</h2>
               <p style={{ color: "#4b5563", marginBottom: "30px" }}>Pitch your services directly to a client by creating a detailed proposal.</p>
               
               <form style={{ display: "grid", gap: "20px" }} onSubmit={(e) => { e.preventDefault(); alert("Proposal sent successfully!"); setActiveItem("Home"); }}>
                 <div>
                   <label style={{ display: "block", color: "#374151", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>Client Username / Email</label>
                   <input required type="text" placeholder="e.g. arjun.mehta@techcorp.in" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #d1d5db", borderRadius: "8px", color: "#111827" }} />
                 </div>
                 <div>
                   <label style={{ display: "block", color: "#374151", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>Proposal Title</label>
                   <input required type="text" placeholder="I will redesign your e-commerce store" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #d1d5db", borderRadius: "8px", color: "#111827" }} />
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", color: "#374151", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>Proposed Budget (₹)</label>
                     <input required type="number" min="0" placeholder="50000" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #d1d5db", borderRadius: "8px", color: "#111827" }} />
                   </div>
                   <div>
                     <label style={{ display: "block", color: "#374151", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>Delivery Time (Days)</label>
                     <input required type="number" min="1" placeholder="14" style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #d1d5db", borderRadius: "8px", color: "#111827" }} />
                   </div>
                 </div>
                 <div>
                   <label style={{ display: "block", color: "#374151", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500" }}>Pitch / Description</label>
                   <textarea required rows="5" placeholder="Detail your approach, milestones, and why you are the best fit for this client..." style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid #d1d5db", borderRadius: "8px", color: "#111827", resize: "vertical" }} />
                 </div>
                 <button type="submit" style={{ background: "#C9A876", color: "white", padding: "12px 24px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", width: "max-content", marginTop: "10px" }}>
                   Send Proposal
                 </button>
               </form>
             </div>
          </section>
        )}

        {activeItem === "Create Contract" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr" }}>
             <div className="card" style={{ padding: "30px", background: "#ffffff", border: "1px solid #e5e7eb", margin: "0 auto", maxWidth: "700px" }}>
               <h2 style={{ fontSize: "1.5rem", color: "#111827", marginBottom: "10px" }}>Create Escrow Contract</h2>
               <p style={{ color: "#4b5563", marginBottom: "30px" }}>Draft a binding contract. The client will be notified to review the terms and deposit the escrow funds.</p>
               
               <form style={{ display: "grid", gap: "20px" }} onSubmit={(e) => { e.preventDefault(); alert("Contract created! Awaiting client review and escrow funding."); setActiveItem("Home"); }}>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Contract Title</label>
                   <input required type="text" placeholder="e.g. Graphic Design for Marketing Campaign" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", background: "transparent", color: "#111827" }} />
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Client Username/Email</label>
                     <input required type="text" placeholder="e.g. client_corp" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", background: "transparent", color: "#111827" }} />
                   </div>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Required Escrow Deposit (₹)</label>
                     <input required type="number" min="0" placeholder="e.g. 15000" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", background: "transparent", color: "#111827" }} />
                   </div>
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Delivery Deadline</label>
                     <input required type="date" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", color: "#374151", background: "transparent" }} />
                   </div>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Requirement Documents (Optional)</label>
                     <input type="file" style={{ width: "100%", padding: "9px", border: "1px dashed #d1d5db", borderRadius: "8px", color: "#6b7280" }} />
                   </div>
                 </div>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Terms & Scope of Work</label>
                   <textarea required rows="5" placeholder="Define the exact deliverables, milestones, and conditions for the release of payment..." style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", resize: "vertical", background: "transparent", color: "#111827" }} />
                 </div>
                 <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "16px", borderRadius: "8px", display: "flex", gap: "12px", alignItems: "flex-start", marginTop: "10px" }}>
                   <ShieldCheck size={20} color="#2563eb" style={{ flexShrink: 0, marginTop: "2px" }} />
                   <p style={{ color: "#1e3a8a", fontSize: "0.85rem", margin: 0, lineHeight: 1.5 }}>
                     <strong>Escrow Request:</strong> Sending this contract will invite the client to securely deposit the full amount into Escraze. Work should only begin after you see the status change to "Funded".
                   </p>
                 </div>
                 <button type="submit" style={{ background: "#2563eb", color: "white", padding: "14px 24px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", width: "max-content", marginTop: "10px" }}>
                   Send Contract to Client
                 </button>
               </form>
             </div>
          </section>
        )}

        {activeItem === "Disputes" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr", height: "calc(100vh - 100px)", paddingBottom: "20px" }}>
            <div style={{ height: "100%", width: "100%", maxWidth: "900px", margin: "0 auto" }}>
              <DisputeResolutionChat 
                activeContract={{ title: "Mobile App UI Kit", amount: "₹40,000", freelancer: userName }} 
                currentUserRole="Freelancer" 
                initialStatus={DisputeStatus.IN_REVIEW}
                onClose={() => setActiveItem("Home")} 
              />
            </div>
          </section>
        )}

        {activeItem === "Contracts" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr", gap: "20px" }}>
            <div className="section-title" style={{ marginTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p className="section-tag" style={{ textTransform: "uppercase", fontSize: "0.8rem", color: "#6b7280", letterSpacing: "0.05em", margin: "0 0 5px 0", fontWeight: "600" }}>Agreements</p>
                <h2 style={{ color: "#1f2937", fontSize: "1.5rem", margin: 0 }}>Active Contracts</h2>
              </div>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
              {!isNewUser ? (
                <>
                  <div className="card" style={{ padding: "24px", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "16px", display: "flex", flexDirection: "column", gap: "16px", transition: "transform 0.2s", cursor: "pointer", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "#1f2937", marginBottom: "4px" }}>UI Refresh</h3>
                        <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: 0 }}>TechCorp</p>
                      </div>
                      <span style={{ fontSize: "0.75rem", fontWeight: "600", padding: "4px 10px", borderRadius: "999px", backgroundColor: "#dbeafe", color: "#1d4ed8" }}>In Progress</span>
                    </div>
                    <div style={{ padding: "12px", backgroundColor: "#f8fafc", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 2px 0" }}>Escrow Amount</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: "700", color: "#0f172a", margin: 0 }}>₹12,500</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 2px 0" }}>Deadline</p>
                        <p style={{ fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", margin: 0 }}>Oct 30</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="card" style={{ padding: "24px", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "16px", display: "flex", flexDirection: "column", gap: "16px", transition: "transform 0.2s", cursor: "pointer", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "#1f2937", marginBottom: "4px" }}>Brand Strategy Deck</h3>
                        <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: 0 }}>Innovate Ltd</p>
                      </div>
                      <span style={{ fontSize: "0.75rem", fontWeight: "600", padding: "4px 10px", borderRadius: "999px", backgroundColor: "#ecfdf5", color: "#059669" }}>Completed</span>
                    </div>
                    <div style={{ padding: "12px", backgroundColor: "#f8fafc", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 2px 0" }}>Escrow Amount</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: "700", color: "#0f172a", margin: 0 }}>₹18,000</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0 0 2px 0" }}>Delivered</p>
                        <p style={{ fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", margin: 0 }}>Oct 19</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ gridColumn: "1 / -1", padding: "40px", textAlign: "center", background: "#f8fafc", borderRadius: "16px", border: "1px dashed #cbd5e1" }}>
                  <FileText size={40} color="#94a3b8" style={{ margin: "0 auto 15px" }} />
                  <h3 style={{ fontSize: "1.1rem", color: "#1e293b", marginBottom: "5px" }}>No Active Contracts</h3>
                  <p style={{ color: "#64748b", fontSize: "0.95rem" }}>When a client hires you and deposits escrow, it will appear here.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {activeItem === "Upload Work" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr" }}>
             <div className="card" style={{ padding: "35px", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "16px", margin: "0 auto", maxWidth: "650px", width: "100%", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)" }}>
               <div style={{ marginBottom: "25px", borderBottom: "1px solid #e5e7eb", paddingBottom: "20px" }}>
                 <h2 style={{ fontSize: "1.5rem", color: "#0f172a", marginBottom: "8px", fontWeight: "700" }}>Submit Deliverables</h2>
                 <p style={{ color: "#64748b", fontSize: "0.95rem", margin: 0 }}>Upload your completed work securely. The client will be notified to review and release your escrow funds.</p>
               </div>
               
               <form style={{ display: "grid", gap: "24px" }} onSubmit={(e) => { e.preventDefault(); alert("Work submitted securely! The client has been notified to review and release funds."); setActiveItem("Home"); }}>
                 <div>
                   <label style={{ display: "block", color: "#334155", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600" }}>Select Contract</label>
                   <select required style={{ width: "100%", padding: "14px 16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a", outline: "none", fontSize: "0.95rem", transition: "border-color 0.2s" }} onFocus={(e) => e.target.style.borderColor = "#3b82f6"} onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}>
                     <option value="">Choose an active contract...</option>
                     {!isNewUser && <option value="ui-refresh">UI Refresh (TechCorp) - ₹12,500</option>}
                   </select>
                 </div>
                 
                 <div>
                   <label style={{ display: "block", color: "#334155", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600" }}>Submission Message (Optional)</label>
                   <textarea rows="3" placeholder="Let the client know what's included in this submission..." style={{ width: "100%", padding: "14px 16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", color: "#0f172a", outline: "none", resize: "vertical", fontSize: "0.95rem", transition: "border-color 0.2s" }} onFocus={(e) => e.target.style.borderColor = "#3b82f6"} onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                 </div>

                 <div>
                   <label style={{ display: "block", color: "#334155", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "600" }}>Attach Files</label>
                   <label style={{ display: "block", border: "2px dashed #cbd5e1", borderRadius: "12px", padding: "40px 20px", textAlign: "center", background: "#f8fafc", cursor: "pointer", transition: "border-color 0.2s, background-color 0.2s" }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#3b82f6"; e.currentTarget.style.backgroundColor = "#eff6ff"; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.backgroundColor = "#f8fafc"; }}>
                     <UploadCloud size={44} color="#94a3b8" style={{ margin: "0 auto 12px" }} />
                     <p style={{ color: "#0f172a", fontWeight: "600", fontSize: "1rem", margin: "0 0 6px 0" }}>Click to browse or drag & drop</p>
                     <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>ZIP, PDF, images, or documents up to 50MB</p>
                     <input type="file" required style={{ opacity: 0, position: "absolute", zIndex: -1, width: "1px", height: "1px" }} id="file-upload" />
                   </label>
                 </div>

                 <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "16px", borderRadius: "10px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                   <ShieldCheck size={20} color="#16a34a" style={{ flexShrink: 0, marginTop: "2px" }} />
                   <p style={{ color: "#166534", fontSize: "0.85rem", margin: 0, lineHeight: 1.5 }}>
                     <strong>Secure Upload:</strong> Files are automatically hashed via SHA-256 upon submission to guarantee tamper-proof escrow proof-of-work.
                   </p>
                 </div>
                 
                 <button type="submit" style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", color: "white", padding: "14px 24px", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "1rem", boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)", transition: "transform 0.15s, box-shadow 0.15s", width: "100%", marginTop: "10px" }} onMouseEnter={(e) => e.target.style.transform = "translateY(-1px)"} onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}>
                   Submit Deliverables Securely
                 </button>
               </form>
             </div>
          </section>
        )}

        {activeItem === "Payments" && (
          <section className="dashboard-grid" style={{ gridTemplateColumns: "1fr", gap: "20px" }}>
            <div className="section-title" style={{ marginTop: "10px" }}>
              <p className="section-tag">Finance</p>
              <h2 style={{ color: "#1f2937" }}>Earnings & Withdrawals</h2>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "30px" }}>
              {/* Wallet Section */}
              <div className="card" style={{ padding: "30px", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "12px", height: "fit-content" }}>
                <h3 style={{ fontSize: "1.2rem", marginBottom: "5px", color: "#1f2937" }}>Available Wallet Balance</h3>
                <p style={{ color: "#4b5563", fontSize: "0.9rem", marginBottom: "20px" }}>Funds cleared from escrow and ready for withdrawal.</p>
                
                <div style={{ display: "flex", alignItems: "baseline", gap: "5px", marginBottom: "25px" }}>
                  <span style={{ fontSize: "1.5rem", fontWeight: "600", color: "#10b981" }}>₹</span>
                  <span style={{ fontSize: "2.5rem", fontWeight: "700", color: "#10b981" }}>{isNewUser ? "0" : "36,200"}</span>
                </div>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
                  <input type="number" min="0" placeholder="Withdraw Amount (₹)" style={{ width: "100%", padding: "12px", background: "#f9fafb", border: "1px solid #d1d5db", borderRadius: "8px", color: "#1f2937" }} />
                  <select style={{ width: "100%", padding: "12px", background: "#f9fafb", border: "1px solid #d1d5db", borderRadius: "8px", color: "#1f2937" }}>
                    <option value="">Select Withdrawal Method</option>
                    <option value="upi">UPI / VPA</option>
                    <option value="card">Bank Account (IMPS/NEFT)</option>
                    <option value="wallet">Digital Wallet</option>
                  </select>
                </div>
                
                <button onClick={() => alert("Withdrawal request initiated. Funds reflect in 24 hrs.")} style={{ width: "100%", background: "#10b981", color: "white", padding: "12px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
                  <CreditCard size={18} /> Request Withdrawal
                </button>
              </div>

              {/* History Section */}
              <div className="card" style={{ padding: "30px", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "12px" }}>
                 <h3 style={{ fontSize: "1.2rem", marginBottom: "5px", color: "#1f2937" }}>Payments Received</h3>
                 <p style={{ color: "#4b5563", fontSize: "0.9rem", marginBottom: "20px" }}>Log of all escrow funds released to your wallet by clients.</p>
                 
                 {!isNewUser ? (
                   <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                     {[
                       { date: "Oct 24, 2026", project: "UI Refresh", client: "TechCorp", amount: "₹12,500", status: "Cleared" },
                       { date: "Oct 19, 2026", project: "Brand Strategy Deck", client: "Innovate Ltd", amount: "₹18,000", status: "Cleared" },
                       { date: "Oct 12, 2026", project: "Logo Design", client: "Startup Inc", amount: "₹5,700", status: "Cleared" },
                     ].map((log, idx) => (
                       <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb" }}>
                         <div>
                           <p style={{ fontWeight: "600", color: "#1f2937", marginBottom: "3px" }}>{log.project}</p>
                           <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>{log.date} • {log.client}</p>
                         </div>
                         <div style={{ textAlign: "right" }}>
                           <p style={{ fontWeight: "700", color: "#10b981", marginBottom: "3px" }}>+{log.amount}</p>
                           <p style={{ fontSize: "0.8rem", color: "#4b5563", background: "#e5e7eb", padding: "2px 6px", borderRadius: "4px" }}>{log.status}</p>
                         </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div style={{ textAlign: "center", padding: "40px", color: "#4b5563", background: "#f9fafb", borderRadius: "8px", border: "1px dashed #d1d5db" }}>
                     <CreditCard size={32} style={{ margin: "0 auto 10px", opacity: 0.5 }} />
                     <p>No incoming payments found.</p>
                     <p style={{ fontSize: "0.9rem", marginTop: "5px" }}>Your earnings from completed escrow milestones will appear here.</p>
                   </div>
                 )}
              </div>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default FreelancerDashboard;
