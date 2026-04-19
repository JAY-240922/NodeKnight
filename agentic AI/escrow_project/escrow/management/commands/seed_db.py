from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from escrow.models import EscrowContract, Escrow

class Command(BaseCommand):
    help = 'Seeds the database with test users and contracts'

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding database...")

        client, _ = User.objects.get_or_create(username='client_alice', email='alice@test.com')
        freelancer, _ = User.objects.get_or_create(username='freelancer_bob', email='bob@test.com')
        
        client.set_password('password')
        client.save()
        freelancer.set_password('password')
        freelancer.save()

        # Check if contract already exists to avoid duplicates
        if not EscrowContract.objects.filter(title="AI Agentic Web App").exists():
            contract = EscrowContract.objects.create(
                client=client,
                freelancer=freelancer,
                title="AI Agentic Web App",
                deliverables_description="A fully functional web app using Django, integrating an LLM agent for dispute resolution. Must have a premium Tailwind UI.",
                amount=2500.00
            )

            # Create the escrow instance
            Escrow.objects.create(contract=contract)
            self.stdout.write(self.style.SUCCESS('Successfully seeded "AI Agentic Web App"!'))
        
        contracts_data = [
            {
                "title": "Mobile App UI Design",
                "deliverables_description": "Create high-fidelity Figma mockups for a new iOS fitness tracking application. Must include at least 15 unique screens.",
                "amount": 1200.00
            },
            {
                "title": "Smart Contract Audit",
                "deliverables_description": "Comprehensive security audit of our ERC-20 token and staking contracts. Deliverable is a PDF report detailing any vulnerabilities.",
                "amount": 3500.00
            },
            {
                "title": "SEO Content Strategy",
                "deliverables_description": "Develop a 3-month SEO content strategy, including keyword research and 10 fully written blog posts.",
                "amount": 800.00
            }
        ]

        for data in contracts_data:
            if not EscrowContract.objects.filter(title=data["title"]).exists():
                contract = EscrowContract.objects.create(
                    client=client,
                    freelancer=freelancer,
                    title=data["title"],
                    deliverables_description=data["deliverables_description"],
                    amount=data["amount"]
                )
                Escrow.objects.create(contract=contract)
                self.stdout.write(self.style.SUCCESS(f'Created contract: {data["title"]}'))
        
        self.stdout.write(self.style.SUCCESS('Seeding complete!'))
