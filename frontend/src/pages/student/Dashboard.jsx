import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { getStoredUser } from "../../services/auth";

export default function Dashboard() {
  const user = getStoredUser();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("enrollments/")
      .then((res) => setEnrollments(res.data))
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-1">Welcome back{user?.first_name ? `, ${user.first_name}` : ""}!</h1>
      <p className="text-muted mb-4">Here's a quick look at your learning.</p>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <h2 className="fw-bold text-primary">
              {loading ? "…" : enrollments.length}
            </h2>
            <p className="text-muted mb-0">Enrolled Courses</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <Link to="/student/courses" className="stretched-link text-decoration-none">
              <h2 className="fw-bold text-primary">+</h2>
              <p className="text-muted mb-0">Browse New Courses</p>
            </Link>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <Link to="/student/my-courses" className="stretched-link text-decoration-none">
              <h2 className="fw-bold text-primary">→</h2>
              <p className="text-muted mb-0">Continue Learning</p>
            </Link>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Recent Enrollments</h4>
      {loading ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : enrollments.length === 0 ? (
        <p className="text-muted">
          You haven't enrolled in any courses yet.{" "}
          <Link to="/student/courses">Browse available courses</Link>.
        </p>
      ) : (
        <ul className="list-group">
          {enrollments.slice(0, 5).map((e) => (
            <li
              key={e.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              {e.course_detail?.title}
              <span className="text-muted small">
                {new Date(e.enrolled_at).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}