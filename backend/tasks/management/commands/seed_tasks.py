from django.core.management.base import BaseCommand
from tasks.models import Task

class Command(BaseCommand):
    help = 'Seeds the database with 5 sample tasks across different statuses.'

    def handle(self, *args, **options):
        # Clear existing tasks to avoid duplicates on re-run
        Task.objects.all().delete()
        self.stdout.write(self.style.WARNING("Clearing existing tasks..."))

        sample_tasks = [
            {
                "title": "Set Up Project Workspace",
                "description": "Initialize Git repository and local development folders.",
                "status": "done"
            },
            {
                "title": "Configure Django Backend",
                "description": "Install dependencies, configure database, and set up REST API endpoints.",
                "status": "done"
            },
            {
                "title": "Build React Frontend Layout",
                "description": "Develop basic React components and styles for the Task Manager UI.",
                "status": "in_progress"
            },
            {
                "title": "Connect React to API",
                "description": "Implement API service calls for creating, listing, and patching tasks.",
                "status": "pending"
            },
            {
                "title": "Write Documentation",
                "description": "Create README file with setup instructions and architectural notes.",
                "status": "pending"
            }
        ]

        for t in sample_tasks:
            task = Task.objects.create(
                title=t["title"],
                description=t["description"],
                status=t["status"]
            )
            self.stdout.write(self.style.SUCCESS(f"Created task: {task.title} ({task.status})"))

        self.stdout.write(self.style.SUCCESS("Database successfully seeded with 5 tasks!"))
