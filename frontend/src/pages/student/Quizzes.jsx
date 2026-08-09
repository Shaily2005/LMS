import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [attemptsByQuiz, setAttemptsByQuiz] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeQuizId, setActiveQuizId] = useState(null);
  // questionState[questionId] = { selected, status: 'unanswered'|'correct'|'wrong'|'revealed', correctAnswer }
  const [questionState, setQuestionState] = useState({});
  const [checkingId, setCheckingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const enrollmentsRes = await api.get("enrollments/");
      const courses = enrollmentsRes.data.map((e) => e.course_detail);

      const quizLists = await Promise.all(
        courses.map((course) =>
          api
            .get(`quizzes/?course=${course.id}`)
            .then((res) => res.data.map((q) => ({ ...q, courseTitle: course.title })))
            .catch(() => [])
        )
      );
      setQuizzes(quizLists.flat());

      const attemptsRes = await api.get("quiz-attempts/");
      const byQuiz = {};
      attemptsRes.data.forEach((a) => {
        byQuiz[a.quiz] = a;
      });
      setAttemptsByQuiz(byQuiz);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load your quizzes.");
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quizId) => {
    setActiveQuizId(quizId);
    setQuestionState({});
  };

  const handleSelect = async (questionId, letter) => {
    setCheckingId(questionId);
    setError("");
    try {
      const res = await api.post(`questions/${questionId}/check/`, { answer: letter });
      setQuestionState((prev) => ({
        ...prev,
        [questionId]: {
          selected: letter,
          status: res.data.correct ? "correct" : "wrong",
          correctAnswer: res.data.correct_answer,
        },
      }));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not check that answer.");
    } finally {
      setCheckingId(null);
    }
  };

  const handleTryAgain = (questionId) => {
    setQuestionState((prev) => ({
      ...prev,
      [questionId]: { selected: null, status: "unanswered", correctAnswer: null },
    }));
  };

  const handleShowAnswer = (questionId) => {
    setQuestionState((prev) => {
      const current = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          ...current,
          selected: current.correctAnswer,
          status: "revealed",
        },
      };
    });
  };

  const handleSubmitQuiz = async (quiz) => {
    setSubmitting(true);
    setError("");
    try {
      const answers = {};
      quiz.questions.forEach((q) => {
        const state = questionState[q.id];
        if (state?.selected) answers[q.id] = state.selected;
      });

      const res = await api.post(`quizzes/${quiz.id}/submit/`, { answers });
      setAttemptsByQuiz((prev) => ({ ...prev, [quiz.id]: res.data }));
      setActiveQuizId(null);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not submit your answers.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">Quizzes</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : quizzes.length === 0 ? (
        <p className="text-muted">
          No quizzes yet — enroll in a course to see its quizzes here.
        </p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {quizzes.map((quiz) => {
            const attempt = attemptsByQuiz[quiz.id];
            const isActive = activeQuizId === quiz.id;
            const allAnswered =
              isActive &&
              quiz.questions.every((q) =>
                ["correct", "revealed"].includes(questionState[q.id]?.status)
              );

            return (
              <div className="card shadow-sm" key={quiz.id}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                    <div>
                      <span className="badge bg-secondary mb-1">{quiz.courseTitle}</span>
                      <h5 className="mb-1">{quiz.title}</h5>
                      <p className="text-muted small mb-1">
                        {quiz.time_limit} min &middot; {quiz.total_marks} marks &middot;{" "}
                        {quiz.question_count}{" "}
                        {quiz.question_count === 1 ? "question" : "questions"}
                      </p>
                      {quiz.description && (
                        <p className="text-muted mb-0">{quiz.description}</p>
                      )}
                    </div>
                    {!isActive && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => startQuiz(quiz.id)}
                        disabled={quiz.question_count === 0}
                      >
                        {attempt ? "Retake Quiz" : "Start Quiz"}
                      </button>
                    )}
                  </div>

                  {attempt && !isActive && (
                    <div className="alert alert-success mt-3 mb-0">
                      Your score: {attempt.score}/{attempt.total_questions}
                    </div>
                  )}

                  {isActive && (
                    <div className="mt-3 border-top pt-3">
                      {quiz.questions.map((q, idx) => {
                        const state = questionState[q.id] || {
                          selected: null,
                          status: "unanswered",
                        };
                        const isLocked = ["correct", "revealed"].includes(state.status);

                        return (
                          <div className="mb-4" key={q.id}>
                            <p className="mb-2">
                              <strong>
                                {idx + 1}. {q.question}
                              </strong>
                            </p>
                            {["a", "b", "c", "d"].map((letter) => {
                              let optionClass = "list-group-item";
                              if (state.selected === letter) {
                                if (state.status === "correct") optionClass += " list-group-item-success";
                                else if (state.status === "wrong") optionClass += " list-group-item-danger";
                              }
                              if (state.status === "revealed" && letter === state.correctAnswer) {
                                optionClass += " list-group-item-success";
                              }

                              return (
                                <button
                                  key={letter}
                                  type="button"
                                  className={`${optionClass} list-group-item-action d-flex align-items-center`}
                                  disabled={isLocked || checkingId === q.id}
                                  onClick={() => handleSelect(q.id, letter)}
                                >
                                  <span className="fw-bold me-2">{letter.toUpperCase()})</span>
                                  {q[`option_${letter}`]}
                                </button>
                              );
                            })}

                            {state.status === "wrong" && (
                              <div className="mt-2 d-flex gap-2">
                                <span className="text-danger small align-self-center">
                                  Not quite.
                                </span>
                                <button
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => handleTryAgain(q.id)}
                                >
                                  Try Again
                                </button>
                                <button
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => handleShowAnswer(q.id)}
                                >
                                  Show Answer
                                </button>
                              </div>
                            )}
                            {state.status === "correct" && (
                              <p className="text-success small mt-2 mb-0">Correct!</p>
                            )}
                            {state.status === "revealed" && (
                              <p className="text-muted small mt-2 mb-0">
                                Correct answer: {state.correctAnswer.toUpperCase()}
                              </p>
                            )}
                          </div>
                        );
                      })}

                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-primary"
                          disabled={!allAnswered || submitting}
                          onClick={() => handleSubmitQuiz(quiz)}
                        >
                          {submitting ? "Submitting..." : "Submit Quiz"}
                        </button>
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => setActiveQuizId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}