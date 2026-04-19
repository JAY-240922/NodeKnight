import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, ShieldAlert, CheckCircle2, ShieldCheck, AlertTriangle } from "lucide-react";
import { agenticMediator, sanitizeMessage, DisputeStatus } from "../../utils/aiAgent";
import newRequest from "../../utils/newRequest";
import "./DisputeResolutionChat.scss";

// Replaces the markdown-like strong tags with actual bold text simply
const formatAIText = (text) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

const DisputeResolutionChat = ({ activeContract, currentUserRole, onClose, initialStatus }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [disputeStatus, setDisputeStatus] = useState(initialStatus || DisputeStatus.OPEN);
  const [piiWarning, setPiiWarning] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    let isMounted = true;
    const fetchDisputeState = async () => {
      try {
        const res = await newRequest.get(`/disputes/${encodeURIComponent(activeContract.title)}`);
        if (isMounted) {
          setMessages(res.data.messages);
          setDisputeStatus(res.data.status);
        }
      } catch (err) {
        console.error("Failed fetching dispute logs from MongoDB", err);
      }
    };
    fetchDisputeState();
    return () => { isMounted = false; };
  }, [activeContract.title]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    // Validate Input for PII
    const { sanitized, hasInfraction } = sanitizeMessage(inputText);
    if (hasInfraction) {
      setPiiWarning(true);
      setTimeout(() => setPiiWarning(false), 5000);
    }

    const newUserMsg = {
      sender: currentUserRole,
      text: sanitized,
    };

    // Optimistic UI thread
    const newThread = [...messages, { _id: Date.now().toString(), ...newUserMsg, timestamp: new Date() }];
    setMessages(newThread);
    setInputText("");

    try {
      await newRequest.post(`/disputes/${encodeURIComponent(activeContract.title)}`, newUserMsg);
    } catch (err) {
      console.error("Failed to save user message to MongoDB", err);
    }

    if (disputeStatus === DisputeStatus.ESCALATED || 
        disputeStatus === DisputeStatus.RESOLVED_CLIENT || 
        disputeStatus === DisputeStatus.RESOLVED_FREELANCER) {
      return; 
    }

    setIsTyping(true);
    
    // Simulate AI Processing Time & generate response
    setTimeout(async () => {
      const aiResponseDecisions = agenticMediator.generateAIResponse(newThread, currentUserRole);
      
      const newAiMsgPayload = {
        sender: "AIAgent",
        text: aiResponseDecisions.text,
        newStatus: aiResponseDecisions.statusChange
      };

      try {
        const res = await newRequest.post(`/disputes/${encodeURIComponent(activeContract.title)}`, newAiMsgPayload);
        // Set actual MongoDB state layout
        setMessages(res.data.messages);
        setDisputeStatus(res.data.status);
      } catch (err) {
        console.error("Failed to save AI message to MongoDB", err);
        // Fallback optimistic
        setMessages(prev => [...prev, { _id: Date.now().toString(), ...newAiMsgPayload, timestamp: new Date() }]);
        setDisputeStatus(aiResponseDecisions.statusChange);
      }
      setIsTyping(false);
    }, 1500);
  };

  const handleEscalateAdmin = async () => {
    const newAiMsgPayload = {
      sender: "AIAgent",
      text: "You have manually requested an administrator. This dispute is now **Escalated**. Please wait for a human review.",
      newStatus: DisputeStatus.ESCALATED
    };
    try {
      const res = await newRequest.post(`/disputes/${encodeURIComponent(activeContract.title)}`, newAiMsgPayload);
      setMessages(res.data.messages);
      setDisputeStatus(res.data.status);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { _id: Date.now().toString(), ...newAiMsgPayload }]);
      setDisputeStatus(DisputeStatus.ESCALATED);
    }
  };

  const renderStatusIcon = () => {
    if (disputeStatus === DisputeStatus.RESOLVED_CLIENT || disputeStatus === DisputeStatus.RESOLVED_FREELANCER) return <CheckCircle2 size={16} />;
    if (disputeStatus === DisputeStatus.ESCALATED) return <AlertTriangle size={16} />;
    return <ShieldCheck size={16} />;
  };

  return (
    <div className="dispute-chat-wrapper">
      <div className="chat-header">
        <div className="header-info">
          <h3>Escraze Dispute Centre <span className="ai-badge">Agentic AI Powered</span></h3>
          <p>Contract: <strong>{activeContract.title}</strong></p>
        </div>
        <div className="header-actions">
          <span className={`status-badge status-${disputeStatus.replace(/\s+/g, '-')}`}>
            {renderStatusIcon()} {disputeStatus}
          </span>
          {disputeStatus !== DisputeStatus.ESCALATED && !disputeStatus.includes("Resolved") && (
            <button className="btn-escalate" onClick={handleEscalateAdmin}>
              Escalate to Admin
            </button>
          )}
          {onClose && (
             <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "1.2rem", marginLeft: "10px" }}>×</button>
          )}
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg._id || msg.id} className={`message ${msg.sender}`}>
            <div className="msg-meta">
              {msg.sender === "AIAgent" ? <ShieldAlert size={14} /> : null}
              <span>{msg.sender === "AIAgent" ? "AI Mediator" : msg.sender === currentUserRole ? "You" : msg.sender}</span>
              <span style={{ fontSize: "0.65rem", fontWeight: "normal" }}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="msg-bubble">
              {msg.sender === "AIAgent" ? formatAIText(msg.text) : msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message AIAgent">
            <div className="msg-meta"><ShieldAlert size={14} /><span>AI Mediator</span></div>
            <div className="msg-bubble" style={{ fontStyle: "italic", opacity: 0.7 }}>
              Agentic AI is analyzing context...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {piiWarning && (
           <div className="pii-warning">
             <AlertTriangle size={14} />
             Warning: Sharing emails, phone numbers, or external links is prohibited. Your message was automatically masked for safety.
           </div>
        )}
        <div className="input-wrapper">
          <button className="attach-btn" title="Upload Proof (Zip/Image)">
            <Paperclip size={20} />
          </button>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={disputeStatus.includes("Resolved") || disputeStatus === DisputeStatus.ESCALATED ? "This dispute is currently closed to new AI messages." : "Type your evidence or response..."}
            disabled={disputeStatus.includes("Resolved") || disputeStatus === DisputeStatus.ESCALATED || isTyping}
            rows={1}
          />
          <button 
            className="send-btn" 
            onClick={handleSend}
            disabled={!inputText.trim() || disputeStatus.includes("Resolved") || disputeStatus === DisputeStatus.ESCALATED || isTyping}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisputeResolutionChat;
