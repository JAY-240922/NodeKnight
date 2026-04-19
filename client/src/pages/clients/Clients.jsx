import React, { useEffect, useState } from "react";
import { Briefcase, Wallet, Calendar, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import "../browse/Browse.scss";

const fallbackClients = [
  {
    _id: "client-1",
    user: {
      username: "Arjun Mehta",
      email: "arjun.mehta@techcorp.in",
      country: "India",
      createdAt: "2024-01-10T08:00:00.000Z",
    },
    accountType: "Startup",
    industry: "Technology",
    typicalProjectBudget: "$500 - $2,000",
    hiringFrequency: "Monthly",
    workDescription:
      "We build SaaS tools and frequently need UI/UX designers and backend developers for new feature sprints.",
  },
  {
    _id: "client-2",
    user: {
      username: "Priya Sharma",
      email: "priya.sharma@brandhouse.com",
      country: "India",
      createdAt: "2024-03-18T11:30:00.000Z",
    },
    accountType: "Small Business",
    industry: "Marketing & Advertising",
    typicalProjectBudget: "$200 - $1,000",
    hiringFrequency: "Weekly",
    workDescription:
      "Running a boutique brand agency — need graphic designers, copywriters, and video editors on demand.",
  },
  {
    _id: "client-3",
    user: {
      username: "Rohan Iyer",
      email: "rohan.iyer@ecomhub.in",
      country: "India",
      createdAt: "2024-02-05T14:50:00.000Z",
    },
    accountType: "Enterprise",
    industry: "E-Commerce",
    typicalProjectBudget: "$2,000 - $10,000",
    hiringFrequency: "Daily",
    workDescription:
      "Large e-commerce platform requiring constant content, SEO, product photography editing, and tech support.",
  },
];

const accountTypeClass = {
  Individual: "badge-teal",
  Startup: "badge-blue",
  "Small Business": "badge-coral",
  Enterprise: "badge-purple",
};

const warmColors = ["#C9A96E", "#B4835D", "#D1A06E", "#B68D65", "#C89A6D"];

const fakeProjectsByIndustry = {
  Technology: [
    {
      title: "Build REST API for SaaS Dashboard",
      budget: "$800",
      category: "Programming & Tech",
      posted: "3 days ago",
    },
    {
      title: "UI Redesign for Web App",
      budget: "$600",
      category: "Graphics & Design",
      posted: "7 days ago",
    },
  ],
  "Marketing & Advertising": [
    {
      title: "Design Social Media Kit for Campaign",
      budget: "$350",
      category: "Graphics & Design",
      posted: "4 days ago",
    },
    {
      title: "Write 10 Blog Posts for Brand",
      budget: "$250",
      category: "Writing & Translation",
      posted: "9 days ago",
    },
  ],
  "E-Commerce": [
    {
      title: "SEO Audit & Keyword Strategy",
      budget: "$1,200",
      category: "Digital Marketing",
      posted: "2 days ago",
    },
    {
      title: "Product Photography Editing (100 images)",
      budget: "$900",
      category: "Video & Animation",
      posted: "6 days ago",
    },
  ],
  Education: [
    {
      title: "Voiceover for 5 Course Modules",
      budget: "$400",
      category: "Music & Audio",
      posted: "5 days ago",
    },
    {
      title: "Animated Explainer Video for Course",
      budget: "$700",
      category: "Video & Animation",
      posted: "10 days ago",
    },
  ],
  Healthcare: [
    {
      title: "Build Patient Portal Frontend",
      budget: "$2,000",
      category: "Programming & Tech",
      posted: "3 days ago",
    },
    {
      title: "Medical Blog Content (8 articles)",
      budget: "$600",
      category: "Writing & Translation",
      posted: "8 days ago",
    },
  ],
  Entertainment: [
    {
      title: "Mix & Master 3 Tracks",
      budget: "$800",
      category: "Music & Audio",
      posted: "4 days ago",
    },
    {
      title: "Animated Lyric Video",
      budget: "$1,000",
      category: "Video & Animation",
      posted: "11 days ago",
    },
  ],
};

const countryFlags = {
  India: "🇮🇳",
  USA: "🇺🇸",
  "United States": "🇺🇸",
  Canada: "🇨🇦",
  UK: "🇬🇧",
  "United Kingdom": "🇬🇧",
};

const getInitials = (username) => {
  if (!username) return "NA";
  return username
    .split(/[^A-Za-z0-9]/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

const getAvatarColor = (username) => {
  if (!username) return warmColors[0];
  return warmColors[username.charCodeAt(0) % warmColors.length];
};

const getMemberSince = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString(undefined, { month: "long", year: "numeric" });
};

const exchangeRate = 83;
const formatIndianNumber = (value) => {
  const str = String(value);
  const [intPart, decPart] = str.split(".");
  const lastThree = intPart.slice(-3);
  const other = intPart.slice(0, -3);
  const formatted = other ? `${other.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}` : lastThree;
  return decPart ? `${formatted}.${decPart}` : formatted;
};

const convertBudget = (usdString) => {
  if (!usdString) return "₹0";
  return usdString.replace(/\$([\d,]+)/g, (_, num) => {
    const value = Math.round(Number(num.replace(/,/g, "")) * exchangeRate);
    return `₹${formatIndianNumber(value)}`;
  });
};

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  
  const navigate = useNavigate();

  const handleMessage = async (targetId) => {
    let activeUser = JSON.parse(sessionStorage.getItem("currentUser") || "{}");
    if (!activeUser?.username) {
       activeUser = {
         _id: "demo-guest-id",
         username: "Guest User",
         isSeller: true, // Guest pretending to be freelancer accessing client
         email: "guest@example.com"
       };
       sessionStorage.setItem("currentUser", JSON.stringify(activeUser));
    }

    try {
      await newRequest.post(`/conversations`, { to: targetId });
    } catch (err) {
      console.log(err);
    }

    if (activeUser.isSeller) {
      navigate('/freelancer-dashboard', { state: { activeTab: 'Chat', targetUser: selectedClient } });
    } else {
      navigate('/client-dashboard', { state: { activeTab: 'Chat', targetUser: selectedClient } });
    }
  };

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await newRequest.get("/clients");
        const safeData = res.data.map(c => ({
          ...c,
          user: c.user || { username: "Platform User", country: "Unknown", createdAt: new Date() }
        }));
        setClients(safeData);
      } catch (err) {
        setClients(fallbackClients);
        setError("");
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  return (
    <div className="browse-page">
      <div className="browse-header">
        <div>
          <p className="eyebrow">Client Directory</p>
          <h1>Browse Clients</h1>
          <p>Find active client profiles and review their project preferences.</p>
        </div>
      </div>

      {loading ? (
        <div className="browse-loading">Loading clients…</div>
      ) : error ? (
        <div className="browse-error">{error}</div>
      ) : (
        <>
          <div className="profile-grid">
            {clients.map((client) => (
              <div
                key={client._id}
                className="profile-card"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedClient(client)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedClient(client);
                  }
                }}
              >
                <div className="profile-card-top">
                  <div
                    className="profile-avatar"
                    style={{ backgroundColor: getAvatarColor(client.user.username) }}
                  >
                    {getInitials(client.user.username)}
                  </div>
                  <div>
                    <h2>{client.user.username}</h2>
                    <p className="location-text">
                      <span className="flag">{countryFlags[client.user.country] || "🌍"}</span>
                      {client.user.country}
                    </p>
                  </div>
                </div>

                <div className="profile-card-body">
                  <span className={`badge ${accountTypeClass[client.accountType]}`}>
                    {client.accountType}
                  </span>

                  <div className="info-row">
                    <Briefcase size={16} />
                    <span>{client.industry}</span>
                  </div>

                  <div className="info-row gold-row">
                    <Wallet size={16} />
                    <span>{convertBudget(client.typicalProjectBudget)}</span>
                  </div>

                  <div className="info-row">
                    <Calendar size={16} />
                    <span>{client.hiringFrequency}</span>
                  </div>

                  <div className="about-block">
                    <p className="section-label">About</p>
                    <p className="about-text">{client.workDescription}</p>
                  </div>
                </div>

                <div className="member-since">Member since {getMemberSince(client.user.createdAt)}</div>
              </div>
            ))}
          </div>

          {selectedClient && (
            <div className="profile-modal-overlay" onClick={() => setSelectedClient(null)}>
              <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-avatar-row">
                  <div
                    className="profile-avatar modal-avatar"
                    style={{ backgroundColor: getAvatarColor(selectedClient.user.username) }}
                  >
                    {getInitials(selectedClient.user.username)}
                  </div>
                  <div>
                    <h2>{selectedClient.user.username}</h2>
                    <p className="location-text">
                      <span className="flag">{countryFlags[selectedClient.user.country] || "🌍"}</span>
                      {selectedClient.user.country}
                    </p>
                    <span className={`badge ${accountTypeClass[selectedClient.accountType]}`}>
                      {selectedClient.accountType}
                    </span>
                  </div>
                </div>

                <div className="modal-row">
                  <span>Industry</span>
                  <strong>{selectedClient.industry}</strong>
                </div>
                <div className="modal-row">
                  <span>Budget</span>
                  <strong>{convertBudget(selectedClient.typicalProjectBudget)}</strong>
                </div>
                <div className="modal-row">
                  <span>Hiring</span>
                  <strong>{selectedClient.hiringFrequency}</strong>
                </div>

                <div className="detail-section">
                  <h2>About</h2>
                  <p>{selectedClient.workDescription}</p>
                </div>

                <div className="detail-section">
                  <h2>Project examples</h2>
                  {(
                    fakeProjectsByIndustry[selectedClient.industry] || fakeProjectsByIndustry.Technology
                  ).map((project) => (
                    <div key={project.title} className="inner-project-card">
                      <div className="project-row">
                        <strong>{project.title}</strong>
                        <span className="project-budget">{convertBudget(project.budget)}</span>
                      </div>
                      <div className="project-meta">
                        <span>{project.category}</span>
                        <span>{project.posted}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="profile-expanded-footer">
                  <span>Member since {getMemberSince(selectedClient.user.createdAt)}</span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={() => handleMessage(selectedClient.user._id || selectedClient._id)} style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MessageCircle size={16} /> Message
                    </button>
                    <button type="button" className="modal-close" onClick={() => setSelectedClient(null)}>
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Clients;
