import React, { useEffect, useState } from "react";
import { ExternalLink, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import "../browse/Browse.scss";

const fallbackFreelancers = [
  {
    _id: "freelancer-1",
    user: {
      username: "Dev Kartik",
      email: "kartik.dev@gmail.com",
      country: "India",
      createdAt: "2024-01-22T09:15:00.000Z",
    },
    category: "Programming & Tech",
    primarySkill: "Full-Stack Web Development",
    experienceLevel: "Expert",
    skills: ["React", "Node.js", "MongoDB", "TypeScript", "AWS"],
    portfolioLink: "https://kartikdev.vercel.app",
    preferredProjectBudget: "$1,000 - $5,000",
    bio:
      "5+ years building scalable web apps. I love clean code, fast APIs, and pixel-perfect UIs. Ex-Flipkart engineer.",
  },
  {
    _id: "freelancer-2",
    user: {
      username: "Neha Designs",
      email: "neha.designs@outlook.com",
      country: "India",
      createdAt: "2024-02-12T10:20:00.000Z",
    },
    category: "Graphics & Design",
    primarySkill: "Brand Identity Design",
    experienceLevel: "Intermediate",
    skills: ["Figma", "Illustrator", "Photoshop", "Logo Design"],
    portfolioLink: "https://behance.net/nehadesigns",
    preferredProjectBudget: "$200 - $1,000",
    bio:
      "Crafting brands that people remember. Worked with 50+ startups across India and Southeast Asia.",
  },
  {
    _id: "freelancer-3",
    user: {
      username: "Rahul Writes",
      email: "rahul.writer@protonmail.com",
      country: "India",
      createdAt: "2024-03-08T13:45:00.000Z",
    },
    category: "Writing & Translation",
    primarySkill: "SEO Content Writing",
    experienceLevel: "Expert",
    skills: ["SEO Writing", "Blog Writing", "Copywriting", "Technical Writing"],
    portfolioLink: "https://rahulwrites.medium.com",
    preferredProjectBudget: "$100 - $500",
    bio:
      "10 years of crafting words that rank and convert. Specialized in SaaS, fintech, and health niches.",
  },
];

const categoryClass = {
  "Graphics & Design": "badge-teal",
  "Digital Marketing": "badge-blue",
  "Writing & Translation": "badge-coral",
  "Video & Animation": "badge-amber",
  "Music & Audio": "badge-purple",
  "Programming & Tech": "badge-green",
};

const experienceClass = {
  Beginner: "level-beginner",
  Intermediate: "level-intermediate",
  Expert: "level-expert",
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

const getSurname = (username) => {
  if (!username) return "";
  const parts = username.trim().split(/[^A-Za-z0-9]+/).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : "";
};

function Freelancers() {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFreelancer, setSelectedFreelancer] = useState(null);
  
  const navigate = useNavigate();

  const handleMessage = async (targetId) => {
    let activeUser = JSON.parse(sessionStorage.getItem("currentUser") || "{}");
    if (!activeUser?.username) {
       activeUser = {
         _id: "demo-guest-id",
         username: "Guest User",
         isSeller: false,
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
      navigate('/freelancer-dashboard', { state: { activeTab: 'Chat', targetUser: selectedFreelancer } });
    } else {
      navigate('/client-dashboard', { state: { activeTab: 'Chat', targetUser: selectedFreelancer } });
    }
  };

  useEffect(() => {
    const fetchFreelancers = async () => {
      try {
        const res = await newRequest.get("/freelancers");
        const safeData = res.data.map(f => ({
          ...f,
          user: f.user || { username: "Platform User", country: "Unknown", createdAt: new Date() }
        }));
        setFreelancers(safeData);
      } catch (err) {
        setFreelancers(fallbackFreelancers);
        setError("");
      } finally {
        setLoading(false);
      }
    };
    fetchFreelancers();
  }, []);

  return (
    <div className="browse-page">
      <div className="browse-header">
        <div>
          <p className="eyebrow">Freelancer Directory</p>
          <h1>Browse Freelancers</h1>
          <p>Explore talent across categories, skills, and budgets.</p>
        </div>
      </div>

      {loading ? (
        <div className="browse-loading">Loading freelancers…</div>
      ) : error ? (
        <div className="browse-error">{error}</div>
      ) : (
        <>
          <div className="profile-grid">
            {freelancers.map((freelancer) => (
              <div
                key={freelancer._id}
                className="profile-card"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedFreelancer(freelancer)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedFreelancer(freelancer);
                  }
                }}
              >
                <div className="profile-card-top">
                  <div className="profile-avatar">{getInitials(freelancer.user.username)}</div>
                  <div>
                    <h2>{freelancer.user.username}</h2>
                    <p className="location-text">
                      <span className="flag">{countryFlags[freelancer.user.country] || "🌍"}</span>
                      {freelancer.user.country}
                    </p>
                  </div>
                </div>

                <div className="profile-card-body">
                  <span className={`badge ${categoryClass[freelancer.category]}`}>
                    {freelancer.category}
                  </span>

                  <h3 className="primary-skill">{freelancer.primarySkill}</h3>

                  <span className={`badge ${experienceClass[freelancer.experienceLevel]}`}>
                    {freelancer.experienceLevel}
                  </span>

                  <div className="skill-chip-row">
                    {freelancer.skills?.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="info-row gold-row">
                    <span>Budget</span>
                    <strong>{convertBudget(freelancer.preferredProjectBudget)}</strong>
                  </div>

                  <div className="about-block">
                    <p className="section-label">About</p>
                    <p>{freelancer.bio}</p>
                  </div>
                </div>

                <div className="member-since">Member since {getMemberSince(freelancer.user.createdAt)}</div>
              </div>
            ))}
          </div>

          {selectedFreelancer && (
            <div className="profile-modal-overlay" onClick={() => setSelectedFreelancer(null)}>
              <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-avatar-row">
                  <div className="profile-avatar modal-avatar">
                    {getInitials(selectedFreelancer.user.username)}
                  </div>
                  <div>
                    <h2>{selectedFreelancer.user.username}</h2>
                    <p className="location-text">
                      <span className="flag">{countryFlags[selectedFreelancer.user.country] || "🌍"}</span>
                      {selectedFreelancer.user.country}
                    </p>
                    <div className="modal-row">
                      <span>Surname</span>
                      <strong>{getSurname(selectedFreelancer.user.username) || selectedFreelancer.user.username}</strong>
                    </div>
                  </div>
                </div>

                <div className="modal-row">
                  <span>Budget</span>
                  <strong>{convertBudget(selectedFreelancer.preferredProjectBudget)}</strong>
                </div>
                <div className="modal-row">
                  <span>Primary skill</span>
                  <strong>{selectedFreelancer.primarySkill}</strong>
                </div>

                <div className="detail-section">
                  <h2>Skills</h2>
                  <div className="skill-chip-row">
                    {selectedFreelancer.skills?.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="detail-section">
                  <h2>About</h2>
                  <p>{selectedFreelancer.bio}</p>
                </div>

                <div className="detail-section">
                  <h2>Portfolio</h2>
                  <a
                    href={selectedFreelancer.portfolioLink}
                    target="_blank"
                    rel="noreferrer"
                    className="detail-link"
                    onClick={(event) => event.stopPropagation()}
                  >
                    View portfolio <ExternalLink size={14} />
                  </a>
                </div>

                <div className="profile-expanded-footer">
                  <span>Member since {getMemberSince(selectedFreelancer.user.createdAt)}</span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={() => handleMessage(selectedFreelancer.user._id || selectedFreelancer._id)} style={{ padding: '8px 16px', background: '#C9A876', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MessageCircle size={16} /> Message
                    </button>
                    <button type="button" className="modal-close" onClick={() => setSelectedFreelancer(null)}>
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

export default Freelancers;
