import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import RichTextContent from "../../components/RichTextContent";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrollingId, setEnrollingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [coursesRes, enrollmentsRes] = await Promise.all([
        api.get("courses/"),
        api.get("enrollments/"),
      ]);

      setCourses(coursesRes.data);
      setEnrolledCourseIds(
        new Set(enrollmentsRes.data.map((e) => e.course))
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not load courses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    setError("");
    try {
      await api.post("enrollments/", { course: courseId });
      setEnrolledCourseIds((prev) => new Set(prev).add(courseId));
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.course?.[0] || data?.detail || "Could not enroll in this course.";
      setError(message);
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1>Available Courses</h1>
        <Link to="/student/my-courses" className="btn btn-outline-primary">
          My Courses
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-muted">No courses are available yet.</p>
      ) : (
        <div className="row g-4">
          {courses.map((course) => {
            const isEnrolled = enrolledCourseIds.has(course.id);
            return (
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
                    <p className="text-muted small mb-1">
                      Instructor: {course.instructor}
                    </p>
                    <RichTextContent
                      html={course.description}
                      className="text-muted flex-grow-1"
                    />
                    <div className="d-flex gap-2 mt-auto">
                      <Link
                        to={`/courses/${course.id}`}
                        className="btn btn-outline-secondary flex-fill"
                      >
                        View Details
                      </Link>
                      <button
                        className={`btn flex-fill ${
                          isEnrolled ? "btn-success" : "btn-primary"
                        }`}
                        disabled={isEnrolled || enrollingId === course.id}
                        onClick={() => handleEnroll(course.id)}
                      >
                        {isEnrolled
                          ? "Enrolled"
                          : enrollingId === course.id
                          ? "Enrolling..."
                          : "Enroll"}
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