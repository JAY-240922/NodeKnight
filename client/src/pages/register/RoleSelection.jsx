import React from "react";
import "./RoleSelection.scss";

function RoleSelection({ onSelectRole }) {
    return (
        <div className="role-selection">
            <div className="role-header">
                <h1>Join Escraze</h1>
                <p>Choose how you'd like to get started</p>
            </div>

            <div className="role-cards">
                <div
                    className="role-card"
                    onClick={() => onSelectRole("client")}
                >
                    <div className="card-icon">
                        <svg
                            width="64"
                            height="64"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <h2>Client</h2>
                    <p>Post projects and hire freelancers</p>
                    <div className="card-hover">
                        <span>Get Started →</span>
                    </div>
                </div>

                <div
                    className="role-card"
                    onClick={() => onSelectRole("freelancer")}
                >
                    <div className="card-icon">
                        <svg
                            width="64"
                            height="64"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                    </div>
                    <h2>Freelancer</h2>
                    <p>Find work and earn money</p>
                    <div className="card-hover">
                        <span>Get Started →</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RoleSelection;
