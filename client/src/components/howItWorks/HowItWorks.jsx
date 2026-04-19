import React from "react";
import "./HowItWorks.scss";

function HowItWorks() {
    const steps = [
        {
            id: "contract",
            number: 1,
            title: "Contract",
            description: "Both parties digitally sign. Contract is hashed & stored.",
            color: "#4A90E2",
        },
        {
            id: "deposit",
            number: 2,
            title: "Deposit",
            description: "Client locks funds into escrow. Freelancer sees FUNDED badge.",
            color: "#17A697",
        },
        {
            id: "upload-proof",
            number: 3,
            title: "Upload Proof",
            description: "SHA-256 hash of file stored. Proves work exists before payment.",
            color: "#7B2CBF",
        },
        {
            id: "verification",
            number: 4,
            title: "Verification",
            description: "Client verifies the uploaded file and approves it or describes the changes (if any).",
            color: "#FF6B35",
        },
        {
            id: "review",
            number: 5,
            title: "Review",
            description: "Full file unlocks only after client approves. Ghost Shield auto-releases if no response in 5 days.",
            color: "#4A90E2",
        },
        {
            id: "released",
            number: 6,
            title: "Released",
            description: "Payment auto-released on approval. Dispute? AI summarises both sides instantly.",
            color: "#17A697",
        },
    ];

    return (
        <div className="how-it-works">
            <div className="container">
                <div className="header">
                    <h1>How Escraze Works</h1>
                    <p>A secure, transparent process for every project</p>
                </div>

                <div className="steps-grid">
                    {steps.map((step) => (
                        <div key={step.number} className="step-item">
                            <div id={step.id} className="step-card">
                                <div className="step-circle" style={{ backgroundColor: step.color }}>
                                    <span>{step.number}</span>
                                </div>
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default HowItWorks;
