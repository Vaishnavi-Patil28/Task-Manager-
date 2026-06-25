from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from .models import Task
from .serializers import TaskSerializer

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.all()
        status_param = self.request.query_params.get('status')
        
        if status_param is not None:
            # The value must be one of the valid choices (pending, in_progress, done)
            valid_choices = ['pending', 'in_progress', 'done']
            if status_param not in valid_choices:
                raise ValidationError(
                    detail="Status filter must be one of the valid choices: pending, in_progress, done.",
                    code=400
                )
            queryset = queryset.filter(status=status_param)
            
        return queryset
