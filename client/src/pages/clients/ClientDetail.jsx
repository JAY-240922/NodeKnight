import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import "../browse/Browse.scss";

const getInitials = (username) => {
  if (!username) return "NA";
  const letters = username.match(/[A-Za-z]/g) || [];
  return letters.slice(0, 2).join("").toUpperCase() || username.slice(0, 2).toUpperCase();
};

const accountTypeClass = {
  Individual: "badge-teal",
  Startup: "badge-blue",
  "Small Business": "badge-coral",
  Enterprise: "badge-pink",
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function ClientDetail() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const res = await newRequest.get(`/clients/${id}`);
        setClient(res.data);
      } catch (err) {
        setError(err.response?.data || "Unable to load client profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [id]);

  return (
    <div className="browse-page detail-view">
      <button type="button" className="detail-back" onClick={() => navigate(-1)}>
        ← Back to Clients
      </button>

      {loading ? (
        <div className="browse-loading">Loading profile…</div>
      ) : error ? (
        <div className="browse-error">{error}</div>
      ) : (
        client && (
          <div className="detail-card">
            <div className="detail-header">
              <div className="profile-avatar detail-avatar">
                {getInitials(client.user.username)}
              </div>
              <div>
                <h1>{client.user.username}</h1>
                <p className="detail-subtitle">{client.user.country}</p>
                <div className="detail-badges">
                  <span className={`badge ${accountTypeClass[client.accountType]}`}>
                    {client.accountType}
                  </span>
                  <span className="badge badge-muted">{client.industry}</span>
                </div>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-row">
                <span>Budget</span>
                <strong>{client.typicalProjectBudget}</strong>
              </div>
              <div className="detail-row">
                <span>Hiring</span>
                <strong>{client.hiringFrequency}</strong>
              </div>
            </div>

            <section className="detail-section">
              <h2>About / Work Description</h2>
              <p>{client.workDescription}</p>
            </section>

            <section className="detail-section">
              <h2>Member since</h2>
              <p>{formatDate(client.user.createdAt)}</p>
            </section>
          </div>
        )
      )}
    </div>
  );
}

export default ClientDetail;
