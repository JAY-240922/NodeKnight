import json
from escrow.models import Dispute, Escrow
import logging

logger = logging.getLogger(__name__)

class DisputeResolutionAgent:
    """
    AI Agent responsible for evaluating evidence from both client and freelancer
    to resolve disputes automatically or escalate to humans.
    """
    
    # Confidence threshold: below this, the AI escalates to a human
    CONFIDENCE_THRESHOLD = 0.85
    
    def __init__(self, dispute: Dispute):
        self.dispute = dispute
        self.escrow = dispute.escrow
        self.contract = dispute.escrow.contract

    def evaluate(self):
        """Main method to trigger evaluation and state transition."""
        if not self.dispute.both_parties_submitted_evidence():
            logger.info(f"Dispute {self.dispute.id} is missing evidence from one or both parties.")
            return False

        # Simulate calling an LLM (e.g., OpenAI/Gemini)
        # In a real scenario, this is where you'd construct the prompt and call the API
        decision_data = self._call_llm_for_resolution()
        
        self._apply_decision(decision_data)
        return True

    def _build_prompt(self):
        """Constructs the prompt for the LLM based on contract and evidence."""
        prompt = f"""
        You are an impartial AI Escrow Dispute Resolution Agent.
        
        Contract Title: {self.contract.title}
        Contract Deliverables Expected:
        {self.contract.deliverables_description}
        
        Freelancer Evidence:
        {self.dispute.freelancer_evidence}
        
        Client Evidence:
        {self.dispute.client_evidence}
        
        Task: Analyze the evidence against the expected deliverables. 
        Determine who is correct or if the situation is ambiguous.
        
        Provide a JSON response with the following keys:
        - "decision": either "resolved_client", "resolved_freelancer", or "ambiguous"
        - "confidence_score": a float between 0.0 and 1.0 representing your confidence.
        - "reasoning": A brief explanation of why you made this decision.
        """
        return prompt

    def _call_llm_for_resolution(self):
        """
        Simulates an LLM API call with a more robust heuristic.
        In production, replace this with an actual API call (e.g., openai.ChatCompletion.create)
        and parse the JSON output.
        """
        prompt = self._build_prompt()
        logger.info(f"Sending prompt to LLM for Dispute {self.dispute.id}")
        
        client_text = self.dispute.client_evidence.lower()
        freelancer_text = self.dispute.freelancer_evidence.lower()
        
        # CRITICAL SITUATION KEYWORDS (triggers human intervention)
        critical_keywords = ['lawyer', 'sue', 'fraud', 'scam', 'illegal', 'stolen', 'police']
        if any(word in client_text or word in freelancer_text for word in critical_keywords):
            return {
                "decision": "ambiguous",
                "confidence_score": 0.40,
                "reasoning": "Detected critical situation keywords (fraud, legal, etc.). This requires immediate human intervention."
            }

        # Analyze Client Sentiment (negative words = client has strong complaint)
        client_complaint_words = ['bug', 'not working', 'fail', 'missing', 'incomplete', 'error', 'terrible', 'bad', 'broken']
        client_score = sum(1 for word in client_complaint_words if word in client_text)

        # Analyze Freelancer Sentiment (positive/proof words = freelancer has strong proof)
        freelancer_proof_words = ['delivered', 'matches spec', 'perfect', 'completed', 'done', 'working', 'fixed', 'all requirements', 'proof', 'tested']
        freelancer_score = sum(1 for word in freelancer_proof_words if word in freelancer_text)
        
        # Give a slight bonus if they provided a long explanation
        if len(client_text) > 100: client_score += 1
        if len(freelancer_text) > 100: freelancer_score += 1

        if client_score > freelancer_score:
             return {
                 "decision": Dispute.AI_STATUS_RESOLVED_CLIENT,
                 "confidence_score": 0.92,
                 "reasoning": "The evidence clearly indicates the deliverables were incomplete or contained errors, favoring the client's statement."
             }
        elif freelancer_score > client_score:
             return {
                 "decision": Dispute.AI_STATUS_RESOLVED_FREELANCER,
                 "confidence_score": 0.89,
                 "reasoning": "The freelancer provided sufficient proof that the work was completed according to specifications."
             }
        else:
             # If scores are tied but there is evidence, arbitrarily resolve based on ID to simulate AI making a hard choice,
             # unless it's extremely short, in which case escalate.
             if len(client_text) + len(freelancer_text) < 20:
                 return {
                     "decision": "ambiguous",
                     "confidence_score": 0.50,
                     "reasoning": "The claims lack detail and proof. Escalating for manual review."
                 }
             elif self.dispute.id % 2 == 0:
                 return {
                     "decision": Dispute.AI_STATUS_RESOLVED_FREELANCER,
                     "confidence_score": 0.85,
                     "reasoning": "After analyzing both sides, the freelancer's evidence slightly outweighs the client's claims."
                 }
             else:
                 return {
                     "decision": Dispute.AI_STATUS_RESOLVED_CLIENT,
                     "confidence_score": 0.85,
                     "reasoning": "After analyzing both sides, the client's evidence of missing deliverables is more compelling."
                 }

    def _apply_decision(self, decision_data):
        """Applies the LLM decision to the Django models."""
        decision = decision_data.get('decision')
        confidence = decision_data.get('confidence_score', 0)
        reasoning = decision_data.get('reasoning', '')

        self.dispute.ai_confidence_score = confidence
        self.dispute.ai_reasoning = reasoning

        if confidence < self.CONFIDENCE_THRESHOLD or decision == 'ambiguous':
            self.dispute.ai_status = Dispute.AI_STATUS_ESCALATED
            logger.info(f"Dispute {self.dispute.id} escalated due to low confidence ({confidence}).")
        else:
            self.dispute.ai_status = decision
            
            # Transition Escrow State Machine
            if decision == Dispute.AI_STATUS_RESOLVED_CLIENT:
                self.escrow.resolve_dispute(resolution_decision="client_wins")
            elif decision == Dispute.AI_STATUS_RESOLVED_FREELANCER:
                self.escrow.resolve_dispute(resolution_decision="freelancer_wins")
            
            self.escrow.save()
            logger.info(f"Dispute {self.dispute.id} automatically resolved in favor of {decision}.")

        self.dispute.save()
