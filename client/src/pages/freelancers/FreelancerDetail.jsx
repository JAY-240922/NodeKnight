import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import "../browse/Browse.scss";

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

const getInitials = (username) => {
  if (!username) return "NA";
  const letters = username.match(/[A-Za-z]/g) || [];
  return letters.slice(0, 2).join("").toUpperCase() || username.slice(0, 2).toUpperCase();
};

const getSurname = (username) => {
  if (!username) return "";
  const parts = username.trim().split(/[^A-Za-z0-9]+/).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : "";
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function FreelancerDetail() {
  const { id } = useParams();
  const [freelancer, setFreelancer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFreelancer = async () => {
      try {
        const res = await newRequest.get(`/freelancers/${id}`);
        setFreelancer(res.data);
      } catch (err) {
        setError(err.response?.data || "Unable to load freelancer profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchFreelancer();
  }, [id]);

  return (
    <div className="browse-page detail-view">
      <button type="button" className="detail-back" onClick={() => navigate(-1)}>
        ← Back to Freelancers
      </button>

      {loading ? (
        <div className="browse-loading">Loading profile…</div>
      ) : error ? (
        <div className="browse-error">{error}</div>
      ) : (
        freelancer && (
          <div className="detail-card">
            <div className="detail-profile-box">
              <div className="profile-box-avatar">
                {getInitials(freelancer.user.username)}
                <span className="profile-box-tag">
                  {getSurname(freelancer.user.username) || "Freelancer"}
                </span>
              </div>
              <div className="profile-box-summary">
                <div>
                  <h1>{freelancer.user.username}</h1>
                  <p className="detail-subtitle">{freelancer.user.country}</p>
                  <div className="detail-badges">
                    <span className={`badge ${categoryClass[freelancer.category]}`}>
                      {freelancer.category}
                    </span>
                    <span className={`badge ${experienceClass[freelancer.experienceLevel]}`}>
                      {freelancer.experienceLevel}
                    </span>
                  </div>
                  <p className="detail-skill">{freelancer.primarySkill}</p>
                </div>

                <div className="profile-box-row">
                  <span className="label">Email</span>
                  <strong>{freelancer.user.email}</strong>
                </div>
                <div className="profile-box-row">
                  <span className="label">Category</span>
                  <strong>{freelancer.category}</strong>
                </div>
                <div className="profile-box-row">
                  <span className="label">Budget</span>
                  <strong>{freelancer.preferredProjectBudget}</strong>
                </div>
                <div className="profile-box-row">
                  <span className="label">Created</span>
                  <strong>{formatDate(freelancer.user.createdAt)}</strong>
                </div>
              </div>
            </div>

            <section className="detail-section">
              <h2>Skills</h2>
              <div className="skill-chips">
                {freelancer.skills?.map((skill) => (
                  <span key={skill} className="skill-chip">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <h2>Bio</h2>
              <p>{freelancer.bio}</p>
            </section>

            <section className="detail-section">
              <h2>Portfolio</h2>
              <a
                className="detail-link"
                href={freelancer.portfolioLink}
                target="_blank"
                rel="noreferrer"
              >
                {freelancer.portfolioLink}
              </a>
            </section>

            <section className="detail-section">
              <h2>Member since</h2>
              <p>{formatDate(freelancer.user.createdAt)}</p>
            </section>
          </div>
        )
      )}
    </div>
  );
}

export default FreelancerDetail;
