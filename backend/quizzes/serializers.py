from rest_framework import serializers
from .models import Quiz, Question, QuizAttempt


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = [
            "id",
            "quiz",
            "question",
            "option_a",
            "option_b",
            "option_c",
            "option_d",
            "correct_answer",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        is_owning_instructor = bool(
            request
            and request.user.is_authenticated
            and request.user.role == "instructor"
            and instance.quiz.course.instructor_id == request.user.id
        )
        if not is_owning_instructor:
            data.pop("correct_answer", None)
        return data


class QuizSerializer(serializers.ModelSerializer):
    questions = serializers.SerializerMethodField()
    question_count = serializers.IntegerField(source="questions.count", read_only=True)

    class Meta:
        model = Quiz
        fields = [
            "id",
            "course",
            "title",
            "description",
            "time_limit",
            "total_marks",
            "questions",
            "question_count",
        ]

    def get_questions(self, obj):
        return QuestionSerializer(
            obj.questions.all(), many=True, context=self.context
        ).data


class QuizAttemptSerializer(serializers.ModelSerializer):
    student = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ["id", "quiz", "student", "score", "total_questions", "submitted_at"]
        read_only_fields = fields