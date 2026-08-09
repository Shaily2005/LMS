import { useEffect, useState } from "react";
import api from "../../services/api";
import RichTextEditor from "../../components/RichTextEditor";
import RichTextContent from "../../components/RichTextContent";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState({ title: "", description: "" });

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("courses/?mine=true");
      setCourses(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not load your courses."
      );
    } finally {
      setLoading(false);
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
      const res = await api.post("courses/", form);
      setCourses((prev) => [res.data, ...prev]);
      setForm({ title: "", description: "" });
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.title?.[0] || data?.description?.[0] || data?.detail ||
        "Could not create the course.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm("Delete this course? This cannot be undone.")) return;

    setDeletingId(courseId);
    setError("");
    try {
      await api.delete(`courses/${courseId}/`);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the course.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">My Courses</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-5">
        <div className="card-body">
          <h5 className="card-title mb-3">Create a New Course</h5>
          <form onSubmit={handleCreate}>
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <RichTextEditor
                value={form.description}
                onChange={(html) => setForm({ ...form, description: html })}
                placeholder="Describe what students will learn in this course..."
              />
            </div>
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Course"}
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">
          You haven't created any courses yet. Use the form above to add one.
        </p>
      ) : (
        <div className="row g-4">
          {courses.map((course) => (
            <div className="col-md-4" key={course.id}>
              <div className="card h-100 shadow-sm">
                {course.thumbnail && (
                  <img
                    src={course.thumbnail}
                    className="card-img-top"
                    alt={course.title}
                    style={{ height: "180px", objectFit: "cover" }}
                  />
                )}
                <div className="card-body d-flex flex-column">
                  <h5>{course.title}</h5>
                  <RichTextContent
                    html={course.description}
                    className="text-muted flex-grow-1"
                  />
                  <p className="text-muted small mb-3">
                    {course.enrolled_count}{" "}
                    {course.enrolled_count === 1 ? "student" : "students"}{" "}
                    enrolled
                  </p>
                  <button
                    className="btn btn-outline-danger mt-auto"
                    disabled={deletingId === course.id}
                    onClick={() => handleDelete(course.id)}
                  >
                    {deletingId === course.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}