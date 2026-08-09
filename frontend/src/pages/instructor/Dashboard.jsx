import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { getStoredUser } from "../../services/auth";

export default function Dashboard() {
  const user = getStoredUser();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("courses/?mine=true"), api.get("enrollments/")])
      .then(([coursesRes, enrollmentsRes]) => {
        setCourses(coursesRes.data);
        setEnrollments(enrollmentsRes.data);
      })
      .catch(() => {
        setCourses([]);
        setEnrollments([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const uniqueStudents = new Set(enrollments.map((e) => e.student)).size;

  return (
    <div className="container mt-5 mb-5">
      <h1 className="mb-1">Welcome back{user?.first_name ? `, ${user.first_name}` : ""}!</h1>
      <p className="text-muted mb-4">Here's an overview of your teaching.</p>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <h2 className="fw-bold text-primary">
              {loading ? "…" : courses.length}
            </h2>
            <p className="text-muted mb-0">Courses Created</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <h2 className="fw-bold text-primary">
              {loading ? "…" : uniqueStudents}
            </h2>
            <p className="text-muted mb-0">Total Students</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm text-center p-4">
            <Link to="/instructor/courses" className="stretched-link text-decoration-none">
              <h2 className="fw-bold text-primary">+</h2>
              <p className="text-muted mb-0">Create a Course</p>
            </Link>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Your Courses</h4>
      {loading ? (
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">
          You haven't created any courses yet.{" "}
          <Link to="/instructor/courses">Create your first course</Link>.
        </p>
      ) : (
        <ul className="list-group">
          {courses.slice(0, 5).map((c) => (
            <li
              key={c.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              {c.title}
              <span className="badge bg-primary rounded-pill">
                {c.enrolled_count} {c.enrolled_count === 1 ? "student" : "students"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}