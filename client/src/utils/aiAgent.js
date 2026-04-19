/**
 * AI Dispute Resolution Agent (Interactive Mediator)
 * Adapted for interactive chat UI with state, context detection, and PII blocking.
 */

export const DisputeStatus = {
  OPEN: "Open",
  IN_REVIEW: "In Review",
  ESCALATED: "Escalated", // Requires human admin
  RESOLVED_CLIENT: "Resolved (Refunded)",
  RESOLVED_FREELANCER: "Resolved (Paid)",
};

const PII_REGEX = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  phone: /(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\b/g,
  social: /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|facebook\.com|instagram\.com|linkedin\.com|t\.me)\/[a-zA-Z0-9_]+/ig
};

export const sanitizeMessage = (text) => {
  let sanitized = text;
  let hasInfraction = false;
  
  if (PII_REGEX.email.test(sanitized)) { sanitized = sanitized.replace(PII_REGEX.email, "[EMAIL BLOCKED]"); hasInfraction = true; }
  if (PII_REGEX.phone.test(sanitized)) { sanitized = sanitized.replace(PII_REGEX.phone, "[PHONE BLOCKED]"); hasInfraction = true; }
  if (PII_REGEX.social.test(sanitized)) { sanitized = sanitized.replace(PII_REGEX.social, "[SOCIAL LINK BLOCKED]"); hasInfraction = true; }
  
  return { sanitized, hasInfraction };
};

export const agenticMediator = {
  detectContext: (messages) => {
    const allText = messages.map(m => m.text).join(" ").toLowerCase();
    if (allText.includes("budget") || allText.includes("pay") || allText.includes("money") || allText.includes("amount")) return "payment";
    if (allText.includes("late") || allText.includes("deadline") || allText.includes("delay") || allText.includes("never received")) return "delivery";
    if (allText.includes("bug") || allText.includes("broken") || allText.includes("wrong") || allText.includes("code") || allText.includes("design")) return "quality";
    return "general";
  },

  generateAIResponse: (messages, role) => {
    // Basic AI decision tree
    const context = agenticMediator.detectContext(messages);
    const textHistory = messages.map(m => m.text.toLowerCase()).join(" ");

    // Critical Keyword Escaping
    const criticalKeywords = ['lawyer', 'sue', 'fraud', 'scam', 'illegal', 'police'];
    if (criticalKeywords.some(word => textHistory.includes(word))) {
      return {
        text: "🚨 **Critical Alert Detected**. Escraze prohibits fraudulent activity and legal threats on the platform. This dispute has been automatically **Escalated** to Human Administrators. Please wait for an Escraze Administrator to join the chat.",
        statusChange: DisputeStatus.ESCALATED
      };
    }

    const messageCount = messages.filter(m => m.sender !== 'AIAgent').length;

    // Follow-ups based on length of conversation
    if (messageCount === 1) {
      if (context === "quality") return { text: "I have registered a dispute regarding work **quality**. To ensure fairness, could the Client please upload screenshots or highlight exactly which requirements were missed?", statusChange: DisputeStatus.IN_REVIEW };
      if (context === "delivery") return { text: "I have registered a dispute regarding **delivery timelines**. Freelancer, can you provide proof of completion or a status update on the delay?", statusChange: DisputeStatus.IN_REVIEW };
      if (context === "payment") return { text: "I have registered a dispute regarding **payment and scope**. Please outline exactly which milestones were agreed upon versus what was delivered.", statusChange: DisputeStatus.IN_REVIEW };
      return { text: "I am the Escraze AI Mediator. I will review evidence from both parties. Please explain the issue clearly.", statusChange: DisputeStatus.IN_REVIEW };
    }

    if (messageCount === 2) {
      return { text: "Thank you for the initial context. I am reviewing the contract terms against the provided statements. Please provide any final ZIP files, links, or visual proof to support your claim before I render a decision.", statusChange: DisputeStatus.IN_REVIEW };
    }

    if (messageCount >= 3) {
      // Analyze Sentiments & Proof Evidence to auto-resolve
      const clientMessages = messages.filter(m => m.sender === 'Client').map(m => m.text.toLowerCase()).join(" ");
      const freelancerMessages = messages.filter(m => m.sender === 'Freelancer').map(m => m.text.toLowerCase()).join(" ");

      const clientComplaintWords = ['bug', 'not working', 'fail', 'missing', 'incomplete', 'error', 'terrible', 'bad', 'broken', 'wrong'];
      let clientScore = clientComplaintWords.reduce((score, word) => score + (clientMessages.includes(word) ? 1 : 0), 0);

      const freelancerProofWords = ['delivered', 'matches spec', 'perfect', 'completed', 'done', 'working', 'fixed', 'all requirements', 'proof', 'tested', 'here is the file'];
      let freelancerScore = freelancerProofWords.reduce((score, word) => score + (freelancerMessages.includes(word) ? 1 : 0), 0);
      
      if (clientMessages.includes("file") || clientMessages.includes("screenshot")) clientScore += 2;
      if (freelancerMessages.includes("file") || freelancerMessages.includes("screenshot")) freelancerScore += 2;

      if (clientScore > freelancerScore) {
        return {
          text: "✅ **Decision Reached:** Based on the contract scope and the evidence provided, the deliverables are deemed incomplete. I am authorizing a full refund of the Escrow deposit back to the Client.",
          statusChange: DisputeStatus.RESOLVED_CLIENT
        };
      } else if (freelancerScore > clientScore) {
        return {
          text: "✅ **Decision Reached:** The Freelancer has provided sufficient verifiable proof of completion according to the contract scope. I am authorizing the release of escrow funds to the Freelancer's wallet.",
          statusChange: DisputeStatus.RESOLVED_FREELANCER
        };
      } else {
        return {
          text: "⚖️ **Ambiguous Evidence:** The evidence provided is contradictory and cannot be resolved by standard AI parameters. This dispute is being escalated manually. An Escraze Administrator will join this thread shortly.",
          statusChange: DisputeStatus.ESCALATED
        };
      }
    }

    return { text: "I am actively listening. Please provide further evidence.", statusChange: DisputeStatus.IN_REVIEW };
  }
};
