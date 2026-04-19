from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.models import User
from django.contrib import messages
from .models import Escrow, Dispute
from .services.ai_agent import DisputeResolutionAgent

def get_current_user(request):
    """Utility to get a mock logged-in user for demonstration."""
    user_id = request.session.get('mock_user_id')
    if user_id:
        return User.objects.filter(id=user_id).first()
    return User.objects.first() # Fallback

def switch_user_view(request):
    """Allows switching between Client and Freelancer for testing."""
    if request.method == 'POST':
        user_id = request.POST.get('user_id')
        if user_id:
            request.session['mock_user_id'] = int(user_id)
            messages.success(request, "User switched successfully.")
    return redirect('dashboard')

def dashboard_view(request):
    user = get_current_user(request)
    if not user:
        return render(request, 'escrow/dashboard.html', {"error": "No users found. Run the seed script."})
    
    # Get escrows where the user is either the client or freelancer
    as_client = Escrow.objects.filter(contract__client=user)
    as_freelancer = Escrow.objects.filter(contract__freelancer=user)
    all_users = User.objects.all()

    context = {
        'current_user': user,
        'client_escrows': as_client,
        'freelancer_escrows': as_freelancer,
        'all_users': all_users,
    }
    return render(request, 'escrow/dashboard.html', context)

def escrow_detail_view(request, escrow_id):
    user = get_current_user(request)
    escrow = get_object_or_404(Escrow, id=escrow_id)
    
    is_client = escrow.contract.client == user
    is_freelancer = escrow.contract.freelancer == user

    context = {
        'current_user': user,
        'escrow': escrow,
        'is_client': is_client,
        'is_freelancer': is_freelancer,
        'dispute': getattr(escrow, 'dispute', None),
        'all_users': User.objects.all(),
    }
    return render(request, 'escrow/escrow_detail.html', context)

def escrow_action_view(request, escrow_id):
    if request.method != 'POST':
        return redirect('escrow_detail', escrow_id=escrow_id)
        
    user = get_current_user(request)
    escrow = get_object_or_404(Escrow, id=escrow_id)
    action = request.POST.get('action')

    try:
        if action == 'submit' and escrow.contract.freelancer == user:
            hash_val = request.POST.get('deliverable_hash', 'dummy_hash_123')
            escrow.submit_deliverable(file_hash=hash_val)
            escrow.save()
            messages.success(request, "Deliverable submitted successfully!")

        elif action == 'approve' and escrow.contract.client == user:
            escrow.approve_deliverable()
            escrow.save()
            messages.success(request, "Deliverable approved! Funds released.")

        elif action == 'dispute':
            # Create a dispute if it doesn't exist
            if not hasattr(escrow, 'dispute'):
                escrow.raise_dispute()
                escrow.save()
                Dispute.objects.create(escrow=escrow)
            
            dispute = escrow.dispute
            evidence = request.POST.get('evidence', '')
            
            if escrow.contract.client == user:
                dispute.client_evidence = evidence
            else:
                dispute.freelancer_evidence = evidence
            dispute.save()
            
            messages.success(request, "Evidence submitted for dispute.")

            # If both parties submitted, trigger AI
            if dispute.both_parties_submitted_evidence():
                agent = DisputeResolutionAgent(dispute)
                agent.evaluate()
                messages.info(request, f"AI Agent evaluated the dispute. Status: {dispute.ai_status}")

    except Exception as e:
        messages.error(request, f"Error: {str(e)}")

    return redirect('escrow_detail', escrow_id=escrow_id)
