import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Students() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("enrollments/")
      .then((res) => setEnrollments(res.data))
      .catch((err) =>
        setError(err.response?.data?.detail || "Could not load your students.")
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = enrollments.filter((e) =>
    `${e.student} ${e.course_detail?.title}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Group by course for a clearer roster view.
  const byCourse = filtered.reduce((acc, e) => {
    const key = e.course_detail?.title || "Unknown course";
    acc[key] = acc[key] || [];
    acc[key].push(e);
    return acc;
  }, {});

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="mb-0">Students</h1>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: "300px" }}
          placeholder="Search by student or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : enrollments.length === 0 ? (
        <p className="text-muted">
          No students have enrolled in your courses yet.
        </p>
      ) : Object.keys(byCourse).length === 0 ? (
        <p className="text-muted">No results match your search.</p>
      ) : (
        Object.entries(byCourse).map(([courseTitle, rows]) => (
          <div className="card shadow-sm mb-4" key={courseTitle}>
            <div className="card-header bg-white fw-bold">
              {courseTitle}{" "}
              <span className="text-muted fw-normal">
                ({rows.length} {rows.length === 1 ? "student" : "students"})
              </span>
            </div>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Enrolled On</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={e.id}>
                      <td>{e.student}</td>
                      <td>{new Date(e.enrolled_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}