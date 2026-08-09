import { useEffect, useState } from "react";
import api from "../../services/api";
import RichTextEditor from "../../components/RichTextEditor";
import RichTextContent from "../../components/RichTextContent";

export default function Lessons() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [lessons, setLessons] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", order: 1 });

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
      setLessons([]);
      return;
    }
    fetchLessons(selectedCourseId);
  }, [selectedCourseId]);

  const fetchLessons = async (courseId) => {
    setLoadingLessons(true);
    setError("");
    try {
      const res = await api.get(`lessons/?course=${courseId}`);
      setLessons(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load lessons.");
    } finally {
      setLoadingLessons(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("lessons/", {
        ...form,
        order: Number(form.order) || 1,
        course: Number(selectedCourseId),
      });
      setLessons((prev) =>
        [...prev, res.data].sort((a, b) => a.order - b.order)
      );
      setForm({ title: "", description: "", order: lessons.length + 2 });
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.title?.[0] || data?.detail || "Could not create the lesson.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    setDeletingId(lessonId);
    setError("");
    try {
      await api.delete(`lessons/${lessonId}/`);
      setLessons((prev) => prev.filter((l) => l.id !== lessonId));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the lesson.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">Lessons</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loadingCourses ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">
          You need to create a course before you can add lessons to it.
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
              <h5 className="card-title mb-3">Add a Lesson</h5>
              <form onSubmit={handleCreate}>
                <div className="row g-3">
                  <div className="col-md-8">
                    <input
                      className="form-control"
                      name="title"
                      placeholder="Lesson title"
                      value={form.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      name="order"
                      placeholder="Order"
                      value={form.order}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <RichTextEditor
                      value={form.description}
                      onChange={(html) =>
                        setForm({ ...form, description: html })
                      }
                      placeholder="Description (optional)"
                    />
                  </div>
                </div>
                <button className="btn btn-primary mt-3" disabled={submitting}>
                  {submitting ? "Adding..." : "Add Lesson"}
                </button>
              </form>
            </div>
          </div>

          {loadingLessons ? (
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          ) : lessons.length === 0 ? (
            <p className="text-muted">No lessons yet for this course.</p>
          ) : (
            <ul className="list-group">
              {lessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="list-group-item d-flex justify-content-between align-items-start"
                >
                  <div>
                    <span className="badge bg-secondary me-2">
                      #{lesson.order}
                    </span>
                    <strong>{lesson.title}</strong>
                    {lesson.description && (
                      <RichTextContent
                        html={lesson.description}
                        className="text-muted small mb-0"
                      />
                    )}
                  </div>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    disabled={deletingId === lesson.id}
                    onClick={() => handleDelete(lesson.id)}
                  >
                    {deletingId === lesson.id ? "Deleting..." : "Delete"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}