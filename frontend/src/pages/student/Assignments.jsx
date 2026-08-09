import { useEffect, useState } from "react";
import api from "../../services/api";
import RichTextContent from "../../components/RichTextContent";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [submissionsByAssignment, setSubmissionsByAssignment] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const enrollmentsRes = await api.get("enrollments/");
      const courses = enrollmentsRes.data.map((e) => e.course_detail);

      const assignmentLists = await Promise.all(
        courses.map((course) =>
          api
            .get(`assignments/?course=${course.id}`)
            .then((res) => res.data.map((a) => ({ ...a, courseTitle: course.title })))
            .catch(() => [])
        )
      );
      const allAssignments = assignmentLists
        .flat()
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
      setAssignments(allAssignments);

      const submissionsRes = await api.get("submissions/");
      const byAssignment = {};
      submissionsRes.data.forEach((s) => {
        byAssignment[s.assignment] = s;
      });
      setSubmissionsByAssignment(byAssignment);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not load your assignments."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (assignmentId, file) => {
    setSelectedFiles((prev) => ({ ...prev, [assignmentId]: file }));
  };

  const handleSubmit = async (assignmentId) => {
    const file = selectedFiles[assignmentId];
    if (!file) {
      setError("Choose a file before submitting.");
      return;
    }
    setSubmittingId(assignmentId);
    setError("");
    try {
      const data = new FormData();
      data.append("assignment", assignmentId);
      data.append("file", file);
      const res = await api.post("submissions/", data);
      setSubmissionsByAssignment((prev) => ({
        ...prev,
        [assignmentId]: res.data,
      }));
    } catch (err) {
      setError(err.response?.data?.detail || "Could not submit your work.");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-4">Assignments</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : assignments.length === 0 ? (
        <p className="text-muted">
          No assignments yet — enroll in a course to see its assignments here.
        </p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {assignments.map((assignment) => {
            const submission = submissionsByAssignment[assignment.id];
            const isPastDue = new Date(assignment.due_date) < new Date();

            return (
              <div className="card shadow-sm" key={assignment.id}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                    <div>
                      <span className="badge bg-secondary mb-1">
                        {assignment.courseTitle}
                      </span>
                      <h5 className="mb-1">{assignment.title}</h5>
                      <p className={`small mb-1 ${isPastDue && !submission ? "text-danger" : "text-muted"}`}>
                        Due {new Date(assignment.due_date).toLocaleString()} &middot;{" "}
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
                          className="small d-block mt-1"
                        >
                          Download assignment attachment
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 border-top pt-3">
                    {submission?.grade != null ? (
                      <div className="alert alert-success mb-2">
                        <strong>
                          Graded: {submission.grade}/{assignment.total_marks}
                        </strong>
                        {submission.feedback && <p className="mb-0 mt-1">{submission.feedback}</p>}
                      </div>
                    ) : submission ? (
                      <p className="text-muted small mb-2">
                        Submitted on{" "}
                        {new Date(submission.submitted_at).toLocaleString()} - awaiting grade.
                      </p>
                    ) : null}

                    <div className="d-flex gap-2 align-items-center flex-wrap">
                      <input
                        type="file"
                        className="form-control form-control-sm"
                        style={{ maxWidth: "300px" }}
                        onChange={(e) =>
                          handleFileChange(assignment.id, e.target.files[0])
                        }
                      />
                      <button
                        className="btn btn-sm btn-primary"
                        disabled={submittingId === assignment.id}
                        onClick={() => handleSubmit(assignment.id)}
                      >
                        {submittingId === assignment.id
                          ? "Submitting..."
                          : submission
                          ? "Resubmit"
                          : "Submit"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
