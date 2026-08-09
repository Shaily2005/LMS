import { useEffect, useState } from "react";
import api from "../../services/api";
import RichTextEditor from "../../components/RichTextEditor";
import RichTextContent from "../../components/RichTextContent";

export default function Assignments() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    due_date: "",
    total_marks: 100,
    attachment: null,
  });

  const [expandedAssignmentId, setExpandedAssignmentId] = useState(null);
  const [submissionsByAssignment, setSubmissionsByAssignment] = useState({});
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [gradeDrafts, setGradeDrafts] = useState({});
  const [gradingId, setGradingId] = useState(null);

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
      setAssignments([]);
      return;
    }
    fetchAssignments(selectedCourseId);
  }, [selectedCourseId]);

  const fetchAssignments = async (courseId) => {
    setLoadingAssignments(true);
    setError("");
    try {
      const res = await api.get(`assignments/?course=${courseId}`);
      setAssignments(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load assignments.");
    } finally {
      setLoadingAssignments(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "attachment") {
      setForm({ ...form, attachment: files[0] || null });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const data = new FormData();
      data.append("course", selectedCourseId);
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("due_date", form.due_date);
      data.append("total_marks", form.total_marks);
      if (form.attachment) data.append("attachment", form.attachment);

      const res = await api.post("assignments/", data);
      setAssignments((prev) => [res.data, ...prev]);
      setForm({
        title: "",
        description: "",
        due_date: "",
        total_marks: 100,
        attachment: null,
      });
      e.target.reset();
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.title?.[0] ||
        data?.due_date?.[0] ||
        data?.detail ||
        "Could not create the assignment.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (assignmentId) => {
    if (!window.confirm("Delete this assignment? This cannot be undone.")) return;
    setDeletingId(assignmentId);
    setError("");
    try {
      await api.delete(`assignments/${assignmentId}/`);
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the assignment.");
    } finally {
      setDeletingId(null);
    }
  };

  const toggleAssignment = async (assignmentId) => {
    if (expandedAssignmentId === assignmentId) {
      setExpandedAssignmentId(null);
      return;
    }
    setExpandedAssignmentId(assignmentId);

    if (!submissionsByAssignment[assignmentId]) {
      setLoadingSubmissions(true);
      try {
        const res = await api.get(`submissions/?assignment=${assignmentId}`);
        setSubmissionsByAssignment((prev) => ({
          ...prev,
          [assignmentId]: res.data,
        }));
      } catch {
        setSubmissionsByAssignment((prev) => ({ ...prev, [assignmentId]: [] }));
      } finally {
        setLoadingSubmissions(false);
      }
    }
  };

  const handleGrade = async (assignmentId, submissionId) => {
    setGradingId(submissionId);
    setError("");
    const draft = gradeDrafts[submissionId] || {};
    try {
      const res = await api.patch(`submissions/${submissionId}/grade/`, {
        grade: draft.grade,
        feedback: draft.feedback ?? "",
      });
      setSubmissionsByAssignment((prev) => ({
        ...prev,
        [assignmentId]: prev[assignmentId].map((s) =>
          s.id === submissionId ? res.data : s
        ),
      }));
    } catch (err) {
      setError(err.response?.data?.grade || "Could not save the grade.");
    } finally {
      setGradingId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">Assignments</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loadingCourses ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">
          You need to create a course before you can add assignments to it.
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
              <h5 className="card-title mb-3">Create an Assignment</h5>
              <form onSubmit={handleCreate}>
                <div className="row g-3">
                  <div className="col-md-8">
                    <input
                      className="form-control"
                      name="title"
                      placeholder="Assignment title"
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
                      name="total_marks"
                      placeholder="Total marks"
                      value={form.total_marks}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-muted">
                      Due date
                    </label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      name="due_date"
                      value={form.due_date}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-muted">
                      Attachment (optional)
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      name="attachment"
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small text-muted">
                      Description
                    </label>
                    <RichTextEditor
                      value={form.description}
                      onChange={(html) =>
                        setForm({ ...form, description: html })
                      }
                      placeholder="Describe the assignment..."
                    />
                  </div>
                </div>
                <button className="btn btn-primary mt-3" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Assignment"}
                </button>
              </form>
            </div>
          </div>

          {loadingAssignments ? (
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          ) : assignments.length === 0 ? (
            <p className="text-muted">No assignments yet for this course.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {assignments.map((assignment) => {
                const isExpanded = expandedAssignmentId === assignment.id;
                const submissions = submissionsByAssignment[assignment.id];

                return (
                  <div className="card shadow-sm" key={assignment.id}>
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                        <div>
                          <h5 className="mb-1">{assignment.title}</h5>
                          <p className="text-muted small mb-1">
                            Due{" "}
                            {new Date(assignment.due_date).toLocaleString()} &middot;{" "}
                            {assignment.total_marks} marks
                          </p>
                          <RichTextContent
                            html={assignment.description}
                            className="text-muted"
                          />
                          {assignment.attachment && (
                            <a
                              href={assignment.attachment}
                              target="_blank"
                              rel="noreferrer"
                              className="small"
                            >
                              View attachment
                            </a>
                          )}
                          <p className="text-muted small mt-2 mb-0">
                            {assignment.submission_count}{" "}
                            {assignment.submission_count === 1
                              ? "submission"
                              : "submissions"}
                          </p>
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => toggleAssignment(assignment.id)}
                          >
                            {isExpanded ? "Hide Submissions" : "View Submissions"}
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={deletingId === assignment.id}
                            onClick={() => handleDelete(assignment.id)}
                          >
                            {deletingId === assignment.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 border-top pt-3">
                          {loadingSubmissions && !submissions ? (
                            <div className="spinner-border spinner-border-sm text-primary" role="status">
                              <span className="visually-hidden">Loading...</span>
                            </div>
                          ) : submissions && submissions.length === 0 ? (
                            <p className="text-muted mb-0">
                              No students have submitted yet.
                            </p>
                          ) : (
                            <div className="table-responsive">
                              <table className="table align-middle">
                                <thead>
                                  <tr>
                                    <th>Student</th>
                                    <th>Submitted</th>
                                    <th>File</th>
                                    <th>Grade</th>
                                    <th>Feedback</th>
                                    <th></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(submissions || []).map((sub) => {
                                    const draft = gradeDrafts[sub.id] || {
                                      grade: sub.grade ?? "",
                                      feedback: sub.feedback ?? "",
                                    };
                                    return (
                                      <tr key={sub.id}>
                                        <td>{sub.student}</td>
                                        <td className="small text-muted">
                                          {new Date(sub.submitted_at).toLocaleString()}
                                        </td>
                                        <td>
                                          <a href={sub.file} target="_blank" rel="noreferrer">
                                            Download
                                          </a>
                                        </td>
                                        <td style={{ width: "100px" }}>
                                          <input
                                            type="number"
                                            min="0"
                                            max={assignment.total_marks}
                                            className="form-control form-control-sm"
                                            value={draft.grade}
                                            onChange={(e) =>
                                              setGradeDrafts((prev) => ({
                                                ...prev,
                                                [sub.id]: { ...draft, grade: e.target.value },
                                              }))
                                            }
                                          />
                                        </td>
                                        <td style={{ minWidth: "180px" }}>
                                          <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            value={draft.feedback}
                                            onChange={(e) =>
                                              setGradeDrafts((prev) => ({
                                                ...prev,
                                                [sub.id]: { ...draft, feedback: e.target.value },
                                              }))
                                            }
                                          />
                                        </td>
                                        <td>
                                          <button
                                            className="btn btn-sm btn-primary"
                                            disabled={gradingId === sub.id}
                                            onClick={() =>
                                              handleGrade(assignment.id, sub.id)
                                            }
                                          >
                                            {gradingId === sub.id ? "Saving..." : "Save"}
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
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
