from django.db import models
from django.contrib.auth.models import User
from django_fsm import FSMField, transition
import hashlib


class EscrowContract(models.Model):
    client = models.ForeignKey(User, related_name='client_contracts', on_delete=models.CASCADE)
    freelancer = models.ForeignKey(User, related_name='freelancer_contracts', on_delete=models.CASCADE)
    title = models.CharField(max_length=255)
    deliverables_description = models.TextField()
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Contract: {self.title} between {self.client.username} and {self.freelancer.username}"

class Escrow(models.Model):
    STATE_DEPOSITED = 'deposited'
    STATE_SUBMITTED = 'submitted'
    STATE_DISPUTED = 'disputed'
    STATE_RESOLVED = 'resolved'
    STATE_RELEASED = 'released'

    STATE_CHOICES = (
        (STATE_DEPOSITED, 'Deposited'),
        (STATE_SUBMITTED, 'Submitted'),
        (STATE_DISPUTED, 'Disputed'),
        (STATE_RESOLVED, 'Resolved'),
        (STATE_RELEASED, 'Released'),
    )

    contract = models.OneToOneField(EscrowContract, on_delete=models.CASCADE)
    state = FSMField(default=STATE_DEPOSITED, choices=STATE_CHOICES)
    
    # "Proof of work" hash constraint (Anti-Vibe constraint #1)
    deliverable_hash = models.CharField(max_length=64, blank=True, null=True, help_text="SHA-256 hash of the deliverable file/zip")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @transition(field=state, source=STATE_DEPOSITED, target=STATE_SUBMITTED)
    def submit_deliverable(self, file_hash):
        """Freelancer submits the deliverable hash."""
        self.deliverable_hash = file_hash

    @transition(field=state, source=STATE_SUBMITTED, target=STATE_RELEASED)
    def approve_deliverable(self):
        """Client approves, funds released automatically."""
        pass # Logic to transfer funds would go here

    @transition(field=state, source=STATE_SUBMITTED, target=STATE_DISPUTED)
    def raise_dispute(self):
        """Either party raises a dispute."""
        pass

    @transition(field=state, source=STATE_DISPUTED, target=STATE_RESOLVED)
    def resolve_dispute(self, resolution_decision):
        """System or Human resolves the dispute."""
        self.resolution_decision = resolution_decision

    @transition(field=state, source=STATE_RESOLVED, target=STATE_RELEASED)
    def release_funds_after_dispute(self):
        """Release funds according to resolution."""
        pass

    def __str__(self):
        return f"Escrow for {self.contract.title} - State: {self.state}"


class Dispute(models.Model):
    escrow = models.OneToOneField(Escrow, on_delete=models.CASCADE, related_name="dispute")
    
    # Evidence submitted by both parties
    client_evidence = models.TextField(blank=True, null=True)
    freelancer_evidence = models.TextField(blank=True, null=True)
    
    # AI Resolution Fields
    AI_STATUS_PENDING = 'pending'
    AI_STATUS_RESOLVED_CLIENT = 'resolved_client'
    AI_STATUS_RESOLVED_FREELANCER = 'resolved_freelancer'
    AI_STATUS_ESCALATED = 'escalated'
    
    AI_STATUS_CHOICES = (
        (AI_STATUS_PENDING, 'Pending AI Review'),
        (AI_STATUS_RESOLVED_CLIENT, 'Resolved in favor of Client'),
        (AI_STATUS_RESOLVED_FREELANCER, 'Resolved in favor of Freelancer'),
        (AI_STATUS_ESCALATED, 'Escalated to Human Support'),
    )
    
    ai_status = models.CharField(max_length=20, choices=AI_STATUS_CHOICES, default=AI_STATUS_PENDING)
    ai_confidence_score = models.FloatField(blank=True, null=True)
    ai_reasoning = models.TextField(blank=True, null=True)
    
    # Human resolution if escalated
    human_resolution_notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def both_parties_submitted_evidence(self):
        return bool(self.client_evidence and self.freelancer_evidence)

    def __str__(self):
        return f"Dispute for {self.escrow.contract.title} - AI Status: {self.ai_status}"
