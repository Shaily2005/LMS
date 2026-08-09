import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyQuestionForm = {
  question: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_answer: "a",
};

export default function Quizzes() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingQuizId, setDeletingQuizId] = useState(null);
  const [error, setError] = useState("");
  const [quizForm, setQuizForm] = useState({
    title: "",
    description: "",
    time_limit: 10,
    total_marks: 100,
  });

  const [expandedQuizId, setExpandedQuizId] = useState(null);
  const [questionForm, setQuestionForm] = useState(emptyQuestionForm);
  const [addingQuestion, setAddingQuestion] = useState(false);
  const [deletingQuestionId, setDeletingQuestionId] = useState(null);

  useEffect(() => {
    api
      .get("courses/?mine=true")
      .then((res) => {
        setCourses(res.data);
        if (res.data.length > 0) setSelectedCourseId(String(res.data[0].id));
      })
      .catch(() => setError("Could not load your courses."))
      .finally(() => setLoadingCourses(false));
  }, []);

  useEffect(() => {
    if (!selectedCourseId) {
      setQuizzes([]);
      return;
    }
    fetchQuizzes(selectedCourseId);
  }, [selectedCourseId]);

  const fetchQuizzes = async (courseId) => {
    setLoadingQuizzes(true);
    setError("");
    try {
      const res = await api.get(`quizzes/?course=${courseId}`);
      setQuizzes(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load quizzes.");
    } finally {
      setLoadingQuizzes(false);
    }
  };

  const handleQuizChange = (e) => {
    setQuizForm({ ...quizForm, [e.target.name]: e.target.value });
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("quizzes/", {
        ...quizForm,
        course: Number(selectedCourseId),
      });
      setQuizzes((prev) => [...prev, res.data]);
      setQuizForm({ title: "", description: "", time_limit: 10, total_marks: 100 });
    } catch (err) {
      const data = err.response?.data;
      setError(data?.title?.[0] || data?.detail || "Could not create the quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm("Delete this quiz and all its questions?")) return;
    setDeletingQuizId(quizId);
    setError("");
    try {
      await api.delete(`quizzes/${quizId}/`);
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the quiz.");
    } finally {
      setDeletingQuizId(null);
    }
  };

  const toggleQuiz = (quizId) => {
    setExpandedQuizId(expandedQuizId === quizId ? null : quizId);
    setQuestionForm(emptyQuestionForm);
  };

  const handleQuestionChange = (e) => {
    setQuestionForm({ ...questionForm, [e.target.name]: e.target.value });
  };

  const handleAddQuestion = async (e, quizId) => {
    e.preventDefault();
    setAddingQuestion(true);
    setError("");
    try {
      const res = await api.post("questions/", { ...questionForm, quiz: quizId });
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === quizId
            ? {
                ...q,
                questions: [...q.questions, res.data],
                question_count: q.question_count + 1,
              }
            : q
        )
      );
      setQuestionForm(emptyQuestionForm);
    } catch (err) {
      const data = err.response?.data;
      setError(data?.question?.[0] || data?.detail || "Could not add the question.");
    } finally {
      setAddingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (quizId, questionId) => {
    setDeletingQuestionId(questionId);
    setError("");
    try {
      await api.delete(`questions/${questionId}/`);
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === quizId
            ? {
                ...q,
                questions: q.questions.filter((qq) => qq.id !== questionId),
                question_count: q.question_count - 1,
              }
            : q
        )
      );
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the question.");
    } finally {
      setDeletingQuestionId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">Quizzes</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loadingCourses ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">
          You need to create a course before you can add quizzes to it.
        </p>
      ) : (
        <>
          <div className="mb-4" style={{ maxWidth: "400px" }}>
            <label className="form-label">Select a course</label>
            <select
              className="form-select"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">Create a Quiz</h5>
              <form onSubmit={handleCreateQuiz}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <input
                      className="form-control"
                      name="title"
                      placeholder="Quiz title"
                      value={quizForm.title}
                      onChange={handleQuizChange}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      name="time_limit"
                      placeholder="Time limit (min)"
                      value={quizForm.time_limit}
                      onChange={handleQuizChange}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      name="total_marks"
                      placeholder="Total marks"
                      value={quizForm.total_marks}
                      onChange={handleQuizChange}
                    />
                  </div>
                  <div className="col-12">
                    <textarea
                      className="form-control"
                      name="description"
                      rows="2"
                      placeholder="Description (optional)"
                      value={quizForm.description}
                      onChange={handleQuizChange}
                    />
                  </div>
                </div>
                <button className="btn btn-primary mt-3" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Quiz"}
                </button>
              </form>
            </div>
          </div>

          {loadingQuizzes ? (
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          ) : quizzes.length === 0 ? (
            <p className="text-muted">No quizzes yet for this course.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {quizzes.map((quiz) => {
                const isExpanded = expandedQuizId === quiz.id;
                return (
                  <div className="card shadow-sm" key={quiz.id}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                        <div>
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
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => toggleQuiz(quiz.id)}
                          >
                            {isExpanded ? "Hide Questions" : "Manage Questions"}
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={deletingQuizId === quiz.id}
                            onClick={() => handleDeleteQuiz(quiz.id)}
                          >
                            {deletingQuizId === quiz.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 border-top pt-3">
                          {quiz.questions.length === 0 ? (
                            <p className="text-muted small">No questions yet.</p>
                          ) : (
                            <ul className="list-group mb-3">
                              {quiz.questions.map((q, idx) => (
                                <li key={q.id} className="list-group-item">
                                  <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                      <strong>
                                        {idx + 1}. {q.question}
                                      </strong>
                                      <div className="small text-muted mt-1">
                                        A) {q.option_a} &nbsp; B) {q.option_b} &nbsp; C) {q.option_c} &nbsp; D) {q.option_d}
                                      </div>
                                      <div className="small text-success mt-1">
                                        Correct: {q.correct_answer.toUpperCase()}
                                      </div>
                                    </div>
                                    <button
                                      className="btn btn-outline-danger btn-sm"
                                      disabled={deletingQuestionId === q.id}
                                      onClick={() => handleDeleteQuestion(quiz.id, q.id)}
                                    >
                                      {deletingQuestionId === q.id ? "..." : "Delete"}
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}

                          <form onSubmit={(e) => handleAddQuestion(e, quiz.id)}>
                            <div className="row g-2">
                              <div className="col-12">
                                <input
                                  className="form-control"
                                  name="question"
                                  placeholder="Question text"
                                  value={questionForm.question}
                                  onChange={handleQuestionChange}
                                  required
                                />
                              </div>
                              <div className="col-md-3">
                                <input
                                  className="form-control"
                                  name="option_a"
                                  placeholder="Option A"
                                  value={questionForm.option_a}
                                  onChange={handleQuestionChange}
                                  required
                                />
                              </div>
                              <div className="col-md-3">
                                <input
                                  className="form-control"
                                  name="option_b"
                                  placeholder="Option B"
                                  value={questionForm.option_b}
                                  onChange={handleQuestionChange}
                                  required
                                />
                              </div>
                              <div className="col-md-3">
                                <input
                                  className="form-control"
                                  name="option_c"
                                  placeholder="Option C"
                                  value={questionForm.option_c}
                                  onChange={handleQuestionChange}
                                  required
                                />
                              </div>
                              <div className="col-md-3">
                                <input
                                  className="form-control"
                                  name="option_d"
                                  placeholder="Option D"
                                  value={questionForm.option_d}
                                  onChange={handleQuestionChange}
                                  required
                                />
                              </div>
                              <div className="col-md-4">
                                <select
                                  className="form-select"
                                  name="correct_answer"
                                  value={questionForm.correct_answer}
                                  onChange={handleQuestionChange}
                                >
                                  <option value="a">Correct: A</option>
                                  <option value="b">Correct: B</option>
                                  <option value="c">Correct: C</option>
                                  <option value="d">Correct: D</option>
                                </select>
                              </div>
                              <div className="col-md-4">
                                <button
                                  className="btn btn-primary w-100"
                                  disabled={addingQuestion}
                                >
                                  {addingQuestion ? "Adding..." : "Add Question"}
                                </button>
                              </div>
                            </div>
                          </form>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
