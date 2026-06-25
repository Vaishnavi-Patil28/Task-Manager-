from rest_framework import serializers
from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_title(self, value):
        if not value or not str(value).strip():
            raise serializers.ValidationError("Title must not be empty.")
        return value.strip()

    def validate_status(self, value):
        if not value:
            return 'pending'
            
        # Clean and check against the allowed values
        # The prompt specifies validation rules: status must be one of the following: Pending, In_progress, Done
        # And model choices: pending, in_progress, done.
        # We normalize to lowercase, but let's check that the raw input belongs to the valid case list:
        # e.g., 'Pending', 'In_progress', 'Done', 'pending', 'in_progress', 'done'
        allowed_raw = ['Pending', 'In_progress', 'Done', 'pending', 'in_progress', 'done']
        
        # Let's also support space normalization ('In Progress' or 'in progress') to be robust
        cleaned_val = str(value).strip()
        normalized_val = cleaned_val.lower().replace(" ", "_")
        
        if cleaned_val not in allowed_raw and normalized_val not in ['pending', 'in_progress', 'done']:
            raise serializers.ValidationError("status must be one of the following: Pending, In_progress, Done")
            
        return normalized_val
