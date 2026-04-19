import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  FileText,
  CreditCard,
  Plus,
  ShieldCheck,
  Settings,
  Bell,
  AlertTriangle,
  Rocket,
  ShieldAlert,
  DollarSign,
  Folder,
  Hourglass,
  CheckCircle2,
  MessageSquare,
  Download,
} from "lucide-react";
import newRequest from "../../utils/newRequest";
import DashboardChat from "../../components/dashboardChat/DashboardChat";
import DisputeResolutionChat from "../../components/disputeChat/DisputeResolutionChat";
import { DisputeStatus } from "../../utils/aiAgent";
import "./ClientDashboard.scss";

const navItems = [
  { id: "Home", label: "Home", icon: <Home size={18} /> },
  { id: "Contracts", label: "Contracts", icon: <FileText size={18} /> },
  { id: "Payments", label: "Payments", icon: <CreditCard size={18} /> },
  { id: "Create Contract", label: "Create Contract", icon: <Plus size={18} /> },
  { id: "Post Project", label: "Post Project", icon: <Plus size={18} /> },
  { id: "Chat", label: "Chat", icon: <MessageSquare size={18} /> },
  { id: "Disputes", label: "Disputes", icon: <ShieldCheck size={18} /> },
  { id: "Settings", label: "Settings", icon: <Settings size={18} /> },
];

const summaryCards = [
  {
    label: "Money in Escrow",
    value: "₹72,900",
    icon: <DollarSign size={20} />,
  },
  {
    label: "Active Contracts",
    value: "6",
    icon: <Folder size={20} />,
  },
  {
    label: "Pending Approvals",
    value: "3",
    icon: <Hourglass size={20} />,
  },
  {
    label: "Completed Payments",
    value: "₹48,300",
    icon: <CheckCircle2 size={20} />,
  },
];

const alerts = [
  {
    title: "Approval pending",
    message: "Approve the final design delivery before releasing the next milestone.",
    icon: <AlertTriangle size={18} />,
    tone: "yellow",
  },
  {
    title: "Work started",
    message: "Development has started on the Escraze brand refresh.",
    icon: <Rocket size={18} />,
    tone: "blue",
  },
  {
    title: "Dispute requires action",
    message: "A dispute has been opened for contract #204 — review and respond.",
    icon: <ShieldAlert size={18} />,
    tone: "red",
  },
];

const activeContracts = [
  {
    title: "Escraze Homepage Refresh",
    freelancer: "Avi Patel",
    amount: "₹18,000",
    status: "Active",
    step: 2,
    progress: 55,
  },
  {
    title: "Mobile App UI Kit",
    freelancer: "Riya Sharma",
    amount: "₹24,500",
    status: "Submitted",
    step: 3,
    progress: 70,
  },
  {
    title: "SEO Landing Page Copy",
    freelancer: "Neel Joshi",
    amount: "₹12,400",
    status: "Dispute",
    step: 1,
    progress: 35,
  },
];

const activityEvents = [
  {
    title: "Payment released",
    detail: "₹12,500 released after milestone approval for the landing page.",
    time: "Today, 11:30 AM",
  },
  {
    title: "Deliverable submitted",
    detail: "Freelancer submitted the final pitch deck for review.",
    time: "Yesterday, 04:20 PM",
  },
  {
    title: "Contract created",
    detail: "Escrow contract created for the new mobile experience.",
    time: "2 days ago",
  },
  {
    title: "Dispute raised",
    detail: "Client requested clarification on milestone 2 scope.",
    time: "3 days ago",
  },
];

function ClientDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || "Home");
  const [targetChatUser, setTargetChatUser] = useState(location.state?.targetUser || null);
  const [contractsList, setContractsList] = useState(activeContracts);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [selectedContractForDispute, setSelectedContractForDispute] = useState(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const currentUser = JSON.parse(sessionStorage.getItem("currentUser") || "null");
  const name = currentUser?.username
    ? currentUser.username
        .replace(/[-_.]+/g, " ")
        .replace(/\b\w/g, (match) => match.toUpperCase())
    : "Jay Client";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleNav = (item) => {
    if (["Home", "Contracts", "Payments", "Chat", "Post Project", "Create Contract", "Settings", "Disputes"].includes(item.id)) {
      setActiveTab(item.id);
    } else if (item.path) {
      navigate(item.path);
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

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleDeposit = async () => {
    if (!depositAmount || Number(depositAmount) <= 0) {
      alert("Please enter a valid deposit amount.");
      return;
    }

    try {
      setIsDepositing(true);
      const res = await loadRazorpayScript();
      if (!res) {
        alert("Razorpay SDK failed to load. Are you online?");
        setIsDepositing(false);
        return;
      }

      // Create local order with backend
      const orderData = await newRequest.post("/payment/create", { amount: depositAmount });

      if (!orderData.data || !orderData.data.id) {
        alert("Server error. Please try again.");
        setIsDepositing(false);
        return;
      }

      const options = {
        key: "rzp_test_SdiqN1RFu2K0KZ", 
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: "Escraze Escrow",
        description: "Deposit to Escrow Wallet",
        order_id: orderData.data.id,
        handler: async function (response) {
          try {
            const verifyRes = await newRequest.post("/payment/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              amount: depositAmount,
              userId: currentUser._id
            });
            
            // Update UI Balance locally
            const updatedUser = { ...currentUser, walletBalance: verifyRes.data.walletBalance };
            sessionStorage.setItem("currentUser", JSON.stringify(updatedUser));
            
            alert(`Payment of ₹${depositAmount} verified successfully! Current Balance: ₹${verifyRes.data.walletBalance}`);
            setDepositAmount("");
            
            // Optionally, force re-render via state update here (if wallet balance displayed somewhere reactive)
            window.location.reload(); // Simple refresh to apply wallet state
          } catch (err) {
            console.error(err);
            alert("Verification Failed. Please check console or contact support.");
          }
        },
        prefill: {
          name: name,
          email: currentUser?.email || "test@example.com",
        },
        theme: {
          color: "#2563eb",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

      paymentObject.on("payment.failed", function (response) {
        alert("Payment Failed! " + response.error.description);
      });

    } catch (error) {
      console.error(error);
      alert("Something went wrong with the deposit.");
    } finally {
      setIsDepositing(false);
    }
  };

  const displaySummaryCards = isNewUser
    ? summaryCards.map(c => ({
        ...c,
        value: ["Active Contracts", "Pending Approvals"].includes(c.label) ? "0" : "₹0"
      }))
    : summaryCards;
  const displayAlerts = isNewUser ? [] : alerts;
  const displayContracts = isNewUser ? [] : contractsList;
  const displayEvents = isNewUser ? [] : activityEvents;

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

  const handleApprove = (contractTitle) => {
    setContractsList(prev => prev.map(c => 
      c.title === contractTitle ? { ...c, status: "Approved", progress: 100, step: 3 } : c
    ));
    alert(`Payment auto-released to ${contractsList.find(c => c.title === contractTitle)?.freelancer}'s wallet via Escraze AI.`);
  };

  const handleReject = (contract) => {
    setSelectedContractForDispute(contract);
    setActiveTab("Disputes");
  };

  const handleCloseModal = () => {
    setShowDisputeModal(false);
    setSelectedContractForDispute(null);
  };

  return (
    <div className="client-dashboard">
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="sidebar-top">
            <div className="sidebar-list">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
                  onClick={() => handleNav(item)}
                >
                  <span className="icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-bottom">
            <button type="button" className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </aside>

        <main className="dashboard-main">
          {activeTab !== "Chat" && (
            <div className="topbar">
              <div className="topbar-left">
                <p className="eyebrow">Welcome back</p>
                <h1>Welcome back, {name.split(" ")[0]}</h1>
                <p>Monitor contracts, approvals, and escrow payments from a single client dashboard.</p>
              </div>
            </div>
          )}

          {activeTab === "Home" && (
            <>
              <section className="summary-grid">
                {displaySummaryCards.map((card) => (
                  <div key={card.label} className="summary-card">
                    <div className="summary-copy">
                      <p className="summary-subtitle">{card.label}</p>
                      <p className="summary-value">{card.value}</p>
                    </div>
                    <div className="icon-circle">{card.icon}</div>
                  </div>
                ))}
              </section>

              <section className="alerts-panel">
                <div className="alerts-card">
                  <div className="section-title">
                    <div>
                      <p className="section-tag">Alerts</p>
                      <h2>Escrow updates</h2>
                    </div>
                  </div>
                  {displayAlerts.length > 0 ? displayAlerts.map((alert) => (
                    <div key={alert.title} className={`alert-card ${alert.tone}`}>
                      <div className="alert-icon">{alert.icon}</div>
                      <div>
                        <p className="alert-title">{alert.title}</p>
                        <p className="alert-copy">{alert.message}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="empty-state" style={{ padding: "1.5rem", textAlign: "center", color: "#6b7280" }}>
                      <p>No alerts yet. Create your first contract to get started!</p>
                    </div>
                  )}
                </div>
                <div className="summary-card summary-compact">
                  <div>
                    <p className="section-tag">Snapshot</p>
                    <h2>Escrow balance</h2>
                  </div>
                  <p className="summary-value">{isNewUser ? "₹0" : "₹72,900"}</p>
                  <p className="summary-subtitle">{isNewUser ? "No funds currently in escrow." : "Funds waiting in escrow across 3 contracts."}</p>
                </div>
              </section>

              <section className="grid-two">
                <div className="contracts-panel">
                  <div className="section-title">
                    <div>
                      <p className="section-tag">Active Contracts</p>
                      <h2>Current escrow workflow</h2>
                    </div>
                  </div>
                  <div className="contract-list">
                    {displayContracts.length > 0 ? displayContracts.map((contract) => (
                      <div key={contract.title} className="contract-card">
                        <div className="contract-head">
                          <div>
                            <p className="contract-title">{contract.title}</p>
                            <p className="contract-meta">Freelancer: {contract.freelancer}</p>
                          </div>
                          <span className={`status-pill ${contract.status === "Active" ? "status-active" : contract.status === "Submitted" ? "status-submitted" : "status-dispute"}`}>
                            {contract.status}
                          </span>
                        </div>
                        <div className="contract-meta">Amount: {contract.amount}</div>
                        <div className="progress-track">
                          <div className="progress-label">
                            <span>Progress</span>
                            <span>{contract.progress}%</span>
                          </div>
                          <div className="step-bar">
                            {['Deposited', 'Submitted', 'Review', 'Released'].map((step, index) => (
                              <div key={step} className={`step-pill ${index <= contract.step ? 'step-active' : ''}`}>
                                {step}
                              </div>
                            ))}
                          </div>
                        </div>
                        {contract.status === "Submitted" && (
                          <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "15px", borderTop: "1px solid #e5e7eb", paddingTop: "20px" }}>
                            <h4 style={{ margin: 0, fontSize: "0.95rem", color: "#111827" }}>Review Final Delivery</h4>
                            <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px dashed #cbd5e1", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <div style={{ background: "#e2e8f0", padding: "8px", borderRadius: "6px" }}>
                                  <FileText size={20} color="#475569" />
                                </div>
                                <div>
                                  <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "600", color: "#1e293b" }}>Final_Deliverables_{contract.title.replace(/\s+/g, '_')}.zip</p>
                                  <p style={{ margin: 0, fontSize: "0.8rem", color: "#64748b" }}>28.4 MB • Uploaded recently</p>
                                </div>
                              </div>
                              <button title="Download Delivery" style={{ background: "white", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "8px", cursor: "pointer", color: "#3b82f6" }}>
                                <Download size={18} />
                              </button>
                            </div>

                            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "5px" }}>
                              <button onClick={() => handleApprove(contract.title)} style={{ flex: 1, padding: "12px", background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", transition: "background 0.2s" }} onMouseEnter={(e)=>e.target.style.background="#059669"} onMouseLeave={(e)=>e.target.style.background="linear-gradient(135deg, #10b981 0%, #059669 100%)"}>Accept & Pay</button>
                              <button onClick={() => handleReject(contract)} style={{ flex: 1, padding: "12px", background: "#fff", color: "#ef4444", border: "2px solid #fee2e2", borderRadius: "8px", cursor: "pointer", fontWeight: "600", transition: "all 0.2s" }} onMouseEnter={(e)=>{e.target.style.background="#fef2f2"; e.target.style.borderColor="#fca5a5";}} onMouseLeave={(e)=>{e.target.style.background="#fff"; e.target.style.borderColor="#fee2e2";}}>Reject & Dispute</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )) : (
                      <div className="empty-state" style={{ padding: "2rem", textAlign: "center", border: "1px dashed #e5e7eb", borderRadius: "12px", color: "#6b7280" }}>
                        <Folder size={32} style={{ margin: "0 auto 1rem", opacity: 0.5 }} />
                        <p>No active contracts.</p>
                        <button onClick={() => navigate("/add")} style={{ marginTop: "1rem", padding: "0.5rem 1rem", background: "#000", color: "#fff", borderRadius: "6px", cursor: "pointer", border: "none" }}>Create a Contract</button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="activities-panel">
                  <div className="section-title">
                    <div>
                      <p className="section-tag">Recent Activity</p>
                      <h2>Timeline</h2>
                    </div>
                  </div>
                  <div className="activity-list">
                    {displayEvents.length > 0 ? displayEvents.map((event) => (
                      <div key={event.title} className="timeline-item">
                        <div className="timeline-bullet" />
                        <div className="timeline-box">
                          <p className="timeline-title">{event.title}</p>
                          <p className="timeline-copy">{event.detail}</p>
                          <p className="timeline-copy"><strong>{event.time}</strong></p>
                        </div>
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

          {activeTab === "Contracts" && (
            <div style={{ marginTop: "30px", background: "#fff", padding: "40px", borderRadius: "12px", border: "1px solid #e5e7eb", textAlign: "center" }}>
              <Folder size={48} color="#9ca3af" style={{ margin: "0 auto 1rem" }} />
              <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Manage Your Contracts</h2>
              <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>Access the dedicated Projects portal to finalize payments and rate your freelancers.</p>
              <button 
                onClick={() => navigate("/orders")}
                style={{ padding: "10px 20px", background: "#111827", color: "white", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600" }}
              >
                Go to Projects Board
              </button>
            </div>
          )}

          {activeTab === "Settings" && (
            <div style={{ marginTop: "30px", background: "#fff", padding: "40px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
              <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Client Profile</h2>
              <p style={{ color: "#6b7280", marginBottom: "2rem", paddingBottom: "1.5rem", borderBottom: "1px solid #e5e7eb" }}>Manage your account identity and business overview.</p>
              
              <div style={{ display: "grid", gap: "20px", maxWidth: "600px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Username</label>
                  <input type="text" readOnly value={name} style={{ width: "100%", padding: "12px", background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: "8px", color: "#9ca3af" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Email Address</label>
                  <input type="email" value={settingsData.email} onChange={(e) => setSettingsData({...settingsData, email: e.target.value})} style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Location (Country)</label>
                  <input type="text" value={settingsData.country} onChange={(e) => setSettingsData({...settingsData, country: e.target.value})} placeholder="e.g. India" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Company / Business Overview</label>
                  <textarea rows="4" value={settingsData.desc} onChange={(e) => setSettingsData({...settingsData, desc: e.target.value})} placeholder="Briefly describe your company..." style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", resize: "vertical" }} />
                </div>
                <button 
                  disabled={isUpdating} 
                  onClick={handleSaveSettings} 
                  style={{ background: isUpdating ? "#9ca3af" : "#2563eb", color: "white", padding: "12px 24px", border: "none", borderRadius: "8px", cursor: isUpdating ? "not-allowed" : "pointer", fontWeight: "600", width: "max-content", marginTop: "1rem" }}
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "Chat" && (
            <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: "75vh", marginTop: "12px" }}>
              <DashboardChat targetUser={targetChatUser} />
            </div>
          )}

          {activeTab === "Create Contract" && (
            <div style={{ marginTop: "30px", background: "#fff", padding: "40px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
               <h2 style={{ fontSize: "1.5rem", marginBottom: "10px" }}>Create Escrow Contract</h2>
               <p style={{ color: "#6b7280", marginBottom: "30px" }}>Draft a direct contract with a freelancer. Funds will be held securely in escrow.</p>
               
               <form style={{ display: "grid", gap: "20px", maxWidth: "700px" }} onSubmit={(e) => { e.preventDefault(); alert("Contract created! Awaiting freelancer signature."); setActiveTab("Home"); }}>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Contract Title</label>
                   <input required type="text" placeholder="e.g. Graphic Design for Marketing Campaign" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Freelancer Username/Email</label>
                     <input required type="text" placeholder="e.g. avi_designer" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                   </div>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Escrow Amount (₹)</label>
                     <input required type="number" min="0" placeholder="e.g. 15000" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                   </div>
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Deadline</label>
                     <input required type="date" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", color: "#374151" }} />
                   </div>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Requirement Documents</label>
                     <input type="file" style={{ width: "100%", padding: "9px", border: "1px dashed #d1d5db", borderRadius: "8px", color: "#6b7280" }} />
                   </div>
                 </div>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Terms & Scope of Work</label>
                   <textarea required rows="5" placeholder="Define the exact deliverables, milestones, and conditions for the release of payment..." style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", resize: "vertical" }} />
                 </div>
                 <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "16px", borderRadius: "8px", display: "flex", gap: "12px", alignItems: "flex-start", marginTop: "10px" }}>
                   <ShieldCheck size={20} color="#16a34a" style={{ flexShrink: 0, marginTop: "2px" }} />
                   <p style={{ color: "#166534", fontSize: "0.85rem", margin: 0, lineHeight: 1.5 }}>
                     <strong>Escrow Protection:</strong> Funding this contract will deduct the specified amount from your wallet and lock it securely until you formally approve the freelancer's final deliverables.
                   </p>
                 </div>
                 <button type="submit" style={{ background: "#2563eb", color: "white", padding: "14px 24px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", width: "max-content", marginTop: "10px" }}>
                   Send Contract & Lock Funds
                 </button>
               </form>
            </div>
          )}

          {activeTab === "Post Project" && (
            <div style={{ marginTop: "30px", background: "#fff", padding: "40px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
               <h2 style={{ fontSize: "1.5rem", marginBottom: "10px" }}>Post a New Project</h2>
               <p style={{ color: "#6b7280", marginBottom: "30px" }}>Broadcast your requirements to let top freelancers pitch their services to you.</p>
               
               <form style={{ display: "grid", gap: "20px", maxWidth: "700px" }} onSubmit={(e) => { e.preventDefault(); alert("Project posted! Freelancers can now bid on this project."); setActiveTab("Home"); }}>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Project Title</label>
                   <input required type="text" placeholder="e.g. Build a SaaS Dashboard" style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                 </div>
                 <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Budget Range</label>
                     <select style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }}>
                       <option>Under ₹10,000</option>
                       <option>₹10,000 - ₹50,000</option>
                       <option>₹50,000 - ₹2,00,000</option>
                       <option>₹2,00,000+</option>
                     </select>
                   </div>
                   <div>
                     <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Category</label>
                     <select style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }}>
                       <option>Programming & Tech</option>
                       <option>Graphics & Design</option>
                       <option>Digital Marketing</option>
                       <option>Writing & Translation</option>
                     </select>
                   </div>
                 </div>
                 <div>
                   <label style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", fontWeight: "500", color: "#374151" }}>Project Scope & Details</label>
                   <textarea required rows="5" placeholder="List your exact deliverables, tech stack if any, and timeline expectations..." style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", resize: "vertical" }} />
                 </div>
                 <button type="submit" style={{ background: "#111827", color: "white", padding: "12px 24px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", width: "max-content", marginTop: "1rem" }}>
                   Post Project
                 </button>
               </form>
            </div>
          )}

          {activeTab === "Payments" && (
            <div style={{ marginTop: "30px" }}>
              <div className="section-title">
                <div>
                  <p className="section-tag">Finance</p>
                  <h2>Manage Payments & Deposits</h2>
                </div>
              </div>
              
              <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 2fr", gap: "30px", marginTop: "20px", display: "grid" }}>
                {/* Deposit Section */}
                <div className="card" style={{ padding: "30px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", height: "fit-content" }}>
                  <h3 style={{ fontSize: "1.2rem", marginBottom: "5px" }}>Deposit Funds</h3>
                  <p style={{ color: "#6b7280", fontSize: "0.9rem", marginBottom: "20px" }}>Add money to your escrow balance to easily match project milestones.</p>
                  
                  <div style={{ display: "flex", alignItems: "baseline", gap: "5px", marginBottom: "25px" }}>
                    <span style={{ fontSize: "1.5rem", fontWeight: "600", color: "#111827" }}>₹</span>
                    <span style={{ fontSize: "2.5rem", fontWeight: "700", color: "#111827" }}>{currentUser?.walletBalance ? currentUser.walletBalance.toLocaleString("en-IN") : "0"}</span>
                    <span style={{ color: "#6b7280", fontSize: "0.9rem", marginLeft: "5px" }}>Available Balance</span>
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
                    <input type="number" min="0" placeholder="Enter Amount (₹)" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px" }} />
                    <select style={{ width: "100%", padding: "12px", border: "1px solid #d1d5db", borderRadius: "8px", background: "white" }}>
                      <option value="">Select Payment Method</option>
                      <option value="upi">UPI (GPay, PhonePe, Paytm)</option>
                      <option value="card">Credit / Debit Card</option>
                      <option value="netbanking">Net Banking</option>
                    </select>
                  </div>
                  
                  <button onClick={handleDeposit} disabled={isDepositing} style={{ width: "100%", background: isDepositing ? "#9ca3af" : "#2563eb", color: "white", padding: "12px", border: "none", borderRadius: "8px", cursor: isDepositing ? "default" : "pointer", fontWeight: "600", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", transition: "background 0.2s" }}>
                    <CreditCard size={18} /> {isDepositing ? "Initializing..." : "Deposit Securely via Razorpay"}
                  </button>
                </div>

                {/* History Section */}
                <div className="card" style={{ padding: "30px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px" }}>
                   <h3 style={{ fontSize: "1.2rem", marginBottom: "5px" }}>Payment Release History</h3>
                   <p style={{ color: "#6b7280", fontSize: "0.9rem", marginBottom: "20px" }}>Log of all funds successfully released to freelancers from your escrow.</p>
                   
                   {!isNewUser ? (
                     <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                       {[
                         { date: "Oct 24, 2026", project: "Escraze Homepage Refresh", freelancer: "Avi Patel", amount: "₹8,000", method: "Escrow Release" },
                         { date: "Oct 18, 2026", project: "Mobile App UI Kit", freelancer: "Riya Sharma", amount: "₹12,500", method: "Escrow Release" },
                         { date: "Oct 05, 2026", project: "SEO Landing Page Copy", freelancer: "Neel Joshi", amount: "₹4,200", method: "Escrow Release" },
                       ].map((log, idx) => (
                         <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px", border: "1px solid #f3f4f6", borderRadius: "8px", background: "#f9fafb" }}>
                           <div>
                             <p style={{ fontWeight: "600", color: "#111827", marginBottom: "3px" }}>{log.project}</p>
                             <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>{log.date} • {log.freelancer}</p>
                           </div>
                           <div style={{ textAlign: "right" }}>
                             <p style={{ fontWeight: "700", color: "#ef4444", marginBottom: "3px" }}>-{log.amount}</p>
                             <p style={{ fontSize: "0.8rem", color: "#4b5563", background: "#e5e7eb", padding: "2px 6px", borderRadius: "4px" }}>{log.method}</p>
                           </div>
                         </div>
                       ))}
                     </div>
                   ) : (
                     <div style={{ textAlign: "center", padding: "40px", color: "#6b7280", background: "#f9fafb", borderRadius: "8px", border: "1px dashed #d1d5db" }}>
                       <DollarSign size={32} style={{ margin: "0 auto 10px", opacity: 0.5 }} />
                       <p>No payment history found.</p>
                       <p style={{ fontSize: "0.9rem", marginTop: "5px" }}>Create your first contract to start releasing payments.</p>
                     </div>
                   )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "Disputes" && (
            <div style={{ marginTop: "30px", background: "#fff", padding: "40px", borderRadius: "12px", border: "1px solid #e5e7eb", textAlign: "center", minHeight: "65vh" }}>
               {selectedContractForDispute ? (
                 <div style={{ height: "calc(100vh - 200px)", width: "100%", maxWidth: "900px", margin: "0 auto", textAlign: "left", minHeight: "500px" }}>
                   <DisputeResolutionChat 
                     activeContract={selectedContractForDispute} 
                     currentUserRole="Client" 
                     initialStatus={DisputeStatus.IN_REVIEW}
                     onClose={() => setActiveTab("Home")} 
                   />
                 </div>
               ) : (
                 <>
                   <ShieldAlert size={48} color="#dc2626" style={{ margin: "0 auto 1rem" }} />
                   <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>No Active Disputes Selected</h2>
                   <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>To dispute a contract, return to your Home dashboard and click 'Reject (Dispute)' on an active contract.</p>
                   <button onClick={() => setActiveTab("Home")} style={{ padding: "10px 20px", background: "#111827", color: "white", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600" }}>Return to Home</button>
                 </>
               )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default ClientDashboard;
