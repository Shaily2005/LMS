import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import api from "../services/api";
import { getStoredUser, isAuthenticated } from "../services/auth";
import RichTextContent from "../components/RichTextContent";

export default function CourseDetail() {
  const { id } = useParams();
  const user = getStoredUser();
  const loggedIn = isAuthenticated();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [enrollment, setEnrollment] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState("");

  const [lessons, setLessons] = useState(null);
  const [completedLessonIds, setCompletedLessonIds] = useState(new Set());
  const [togglingLessonId, setTogglingLessonId] = useState(null);

  useEffect(() => {
    // Public data - don't attach any auth token, so a stale/invalid token
    // in localStorage can't turn a public page into a 401.
    axios
      .get(`http://127.0.0.1:8000/api/courses/${id}/`)
      .then((res) => setCourse(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!loggedIn || user?.role !== "student") return;

    api
      .get("enrollments/")
      .then((res) => {
        const match = res.data.find((e) => e.course === Number(id));
        setEnrollment(match || null);
      })
      .catch(() => {});
  }, [id, loggedIn, user?.role]);

  useEffect(() => {
    if (!enrollment) return;

    api
      .get(`lessons/?course=${id}`)
      .then((res) => setLessons(res.data))
      .catch(() => setLessons([]));

    api
      .get("progress/")
      .then((res) =>
        setCompletedLessonIds(
          new Set(res.data.filter((p) => p.completed).map((p) => p.lesson))
        )
      )
      .catch(() => {});
  }, [enrollment, id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    setEnrollError("");
    try {
      const res = await api.post("enrollments/", { course: Number(id) });
      setEnrollment(res.data);
    } catch (err) {
      const data = err.response?.data;
      setEnrollError(
        data?.course?.[0] || data?.detail || "Could not enroll in this course."
      );
    } finally {
      setEnrolling(false);
    }
  };

  const toggleLessonComplete = async (lessonId, currentlyCompleted) => {
    setTogglingLessonId(lessonId);
    try {
      await api.post("progress/", {
        lesson: lessonId,
        completed: !currentlyCompleted,
      });
      setCompletedLessonIds((prev) => {
        const next = new Set(prev);
        if (currentlyCompleted) next.delete(lessonId);
        else next.add(lessonId);
        return next;
      });
    } finally {
      setTogglingLessonId(null);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">
          This course doesn't exist or is no longer available.
        </div>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  const isOwningInstructor =
    loggedIn && user?.role === "instructor" && user?.id === course.instructor_id;

  return (
    <div className="container mt-5 mb-5">
      <Link to="/" className="text-decoration-none">
        &larr; Back
      </Link>

      <div className="row mt-3">
        <div className="col-lg-8">
          {course.thumbnail && (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="img-fluid rounded mb-4"
              style={{ maxHeight: "360px", width: "100%", objectFit: "cover" }}
            />
          )}

          <h1>{course.title}</h1>
          <p className="text-muted">
            Instructor: {course.instructor} &middot; {course.enrolled_count}{" "}
            {course.enrolled_count === 1 ? "student" : "students"} enrolled
          </p>
          <RichTextContent html={course.description} />

          <h4 className="mt-5 mb-3">Curriculum</h4>

          {!loggedIn ? (
            <div className="alert alert-secondary">
              <Link to="/login">Log in</Link> as a student to view the full
              curriculum and enroll.
            </div>
          ) : user?.role !== "student" ? (
            isOwningInstructor ? (
              <div className="alert alert-secondary">
                You manage this course.{" "}
                <Link to="/instructor/lessons">Manage lessons</Link>
              </div>
            ) : (
              <div className="alert alert-secondary">
                Curriculum is only shown to enrolled students.
              </div>
            )
          ) : !enrollment ? (
            <div className="alert alert-secondary">
              Enroll in this course to unlock the curriculum.
            </div>
          ) : lessons === null ? (
            <div className="spinner-border spinner-border-sm text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          ) : lessons.length === 0 ? (
            <p className="text-muted">
              No lessons have been added to this course yet.
            </p>
          ) : (
            <ul className="list-group">
              {lessons.map((lesson) => {
                const isCompleted = completedLessonIds.has(lesson.id);
                return (
                  <li
                    key={lesson.id}
                    className="list-group-item d-flex align-items-start"
                  >
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={isCompleted}
                        disabled={togglingLessonId === lesson.id}
                        onChange={() =>
                          toggleLessonComplete(lesson.id, isCompleted)
                        }
                        id={`lesson-${lesson.id}`}
                      />
                      <label
                        className={`form-check-label ${
                          isCompleted ? "text-decoration-line-through text-muted" : ""
                        }`}
                        htmlFor={`lesson-${lesson.id}`}
                      >
                        <span className="badge bg-secondary me-2">
                          #{lesson.order}
                        </span>
                        {lesson.title}
                      </label>
                      {lesson.description && (
                        <RichTextContent
                          html={lesson.description}
                          className="text-muted small mb-0 ms-4"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body text-center">
              {!loggedIn ? (
                <>
                  <p className="text-muted">Log in as a student to enroll.</p>
                  <Link to="/login" className="btn btn-primary w-100">
                    Login
                  </Link>
                </>
              ) : user?.role !== "student" ? (
                <p className="text-muted mb-0">
                  {isOwningInstructor
                    ? "This is your course."
                    : "Only students can enroll in courses."}
                </p>
              ) : enrollment ? (
                <p className="text-success fw-bold mb-0">
                  ✓ You're enrolled in this course
                </p>
              ) : (
                <>
                  {enrollError && (
                    <div className="alert alert-danger small">{enrollError}</div>
                  )}
                  <button
                    className="btn btn-primary w-100"
                    disabled={enrolling}
                    onClick={handleEnroll}
                  >
                    {enrolling ? "Enrolling..." : "Enroll Now"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}