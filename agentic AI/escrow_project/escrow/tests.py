from django.test import TestCase
from django.contrib.auth.models import User
from .models import EscrowContract, Escrow, Dispute
from .services.ai_agent import DisputeResolutionAgent
import hashlib

class EscrowLifecycleTest(TestCase):

    def setUp(self):
        self.client_user = User.objects.create_user(username='client', password='password')
        self.freelancer_user = User.objects.create_user(username='freelancer', password='password')
        
        self.contract = EscrowContract.objects.create(
            client=self.client_user,
            freelancer=self.freelancer_user,
            title="Website Development",
            deliverables_description="A fully responsive Django website.",
            amount=500.00
        )
        
        # Initial state is DEPOSITED
        self.escrow = Escrow.objects.create(contract=self.contract)

    def test_happy_path_lifecycle(self):
        """Test the lifecycle where deliverables are submitted and approved."""
        self.assertEqual(self.escrow.state, Escrow.STATE_DEPOSITED)
        
        # Freelancer submits deliverable
        mock_file_content = b"my code deliverable"
        file_hash = hashlib.sha256(mock_file_content).hexdigest()
        
        self.escrow.submit_deliverable(file_hash=file_hash)
        self.escrow.save()
        self.assertEqual(self.escrow.state, Escrow.STATE_SUBMITTED)
        self.assertEqual(self.escrow.deliverable_hash, file_hash)
        
        # Client approves deliverable
        self.escrow.approve_deliverable()
        self.escrow.save()
        self.assertEqual(self.escrow.state, Escrow.STATE_RELEASED)

    def test_dispute_freelancer_wins_automatically(self):
        """Test AI resolving dispute in favor of freelancer."""
        self.escrow.submit_deliverable(file_hash="dummy_hash")
        self.escrow.save()
        
        # A dispute is raised
        self.escrow.raise_dispute()
        self.escrow.save()
        self.assertEqual(self.escrow.state, Escrow.STATE_DISPUTED)
        
        # Both parties submit evidence
        dispute = Dispute.objects.create(
            escrow=self.escrow,
            client_evidence="The site is incomplete.",
            freelancer_evidence="I delivered all features and it matches spec perfectly."
        )
        
        # Run AI Agent
        agent = DisputeResolutionAgent(dispute)
        success = agent.evaluate()
        
        self.assertTrue(success)
        
        # Check assertions (Based on our mock AI logic, 'matches spec' means freelancer wins)
        dispute.refresh_from_db()
        self.escrow.refresh_from_db()
        
        self.assertEqual(dispute.ai_status, Dispute.AI_STATUS_RESOLVED_FREELANCER)
        self.assertGreaterEqual(dispute.ai_confidence_score, 0.85)
        self.assertEqual(self.escrow.state, Escrow.STATE_RESOLVED)

    def test_dispute_escalates_to_human(self):
        """Test AI escalating ambiguous cases to human."""
        self.escrow.submit_deliverable(file_hash="dummy_hash")
        self.escrow.save()
        
        self.escrow.raise_dispute()
        self.escrow.save()
        
        dispute = Dispute.objects.create(
            escrow=self.escrow,
            client_evidence="He did a bad job and I will call my lawyer.",
            freelancer_evidence="I did a good job."
        )
        
        # Run AI Agent
        agent = DisputeResolutionAgent(dispute)
        success = agent.evaluate()
        
        self.assertTrue(success)
        
        dispute.refresh_from_db()
        self.escrow.refresh_from_db()
        
        # Since the evidence doesn't trigger the high-confidence keywords, it should escalate
        self.assertEqual(dispute.ai_status, Dispute.AI_STATUS_ESCALATED)
        self.assertLess(dispute.ai_confidence_score, 0.85)
        
        # Escrow state should remain DISPUTED, waiting for human intervention
        self.assertEqual(self.escrow.state, Escrow.STATE_DISPUTED)
