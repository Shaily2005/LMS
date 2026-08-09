import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import RichTextContent from "../../components/RichTextContent";

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [lessonsByCourse, setLessonsByCourse] = useState({});
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState(new Set());
  const [togglingLessonId, setTogglingLessonId] = useState(null);

  useEffect(() => {
    fetchEnrollments();
    fetchProgress();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("enrollments/");
      setEnrollments(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load your courses.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await api.get("progress/");
      setCompletedLessonIds(
        new Set(res.data.filter((p) => p.completed).map((p) => p.lesson))
      );
    } catch {
      // Non-fatal - lessons will just show as not-yet-completed.
    }
  };

  const toggleCourse = async (courseId) => {
    if (expandedCourseId === courseId) {
      setExpandedCourseId(null);
      return;
    }
    setExpandedCourseId(courseId);

    if (!lessonsByCourse[courseId]) {
      setLoadingLessons(true);
      try {
        const res = await api.get(`lessons/?course=${courseId}`);
        setLessonsByCourse((prev) => ({ ...prev, [courseId]: res.data }));
      } catch {
        setLessonsByCourse((prev) => ({ ...prev, [courseId]: [] }));
      } finally {
        setLoadingLessons(false);
      }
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
        if (currentlyCompleted) {
          next.delete(lessonId);
        } else {
          next.add(lessonId);
        }
        return next;
      });
    } catch {
      setError("Could not update lesson progress.");
    } finally {
      setTogglingLessonId(null);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1>My Courses</h1>
        <Link to="/student/courses" className="btn btn-outline-primary">
          Browse Courses
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted mb-3">
            You haven't enrolled in any courses yet.
          </p>
          <Link to="/student/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {enrollments.map((enrollment) => {
            const course = enrollment.course_detail;
            const isExpanded = expandedCourseId === course.id;
            const lessons = lessonsByCourse[course.id];
            const completedCount = (lessons || []).filter((l) =>
              completedLessonIds.has(l.id)
            ).length;

            return (
              <div className="card shadow-sm" key={enrollment.id}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                    <div>
                      <h5 className="mb-1">{course?.title}</h5>
                      <p className="text-muted small mb-1">
                        Instructor: {course?.instructor}
                      </p>
                      <RichTextContent
                        html={course?.description}
                        className="text-muted mb-0"
                      />
                      {lessons && (
                        <p className="text-muted small mt-2 mb-0">
                          {completedCount}/{lessons.length} lessons completed
                        </p>
                      )}
                    </div>
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => toggleCourse(course.id)}
                    >
                      {isExpanded ? "Hide Lessons" : "View Lessons"}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 border-top pt-3">
                      {loadingLessons && !lessons ? (
                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      ) : lessons && lessons.length === 0 ? (
                        <p className="text-muted mb-0">
                          No lessons have been added to this course yet.
                        </p>
                      ) : (
                        <ul className="list-group">
                          {(lessons || []).map((lesson) => {
                            const isCompleted = completedLessonIds.has(lesson.id);
                            return (
                              <li
                                key={lesson.id}
                                className="list-group-item d-flex justify-content-between align-items-start"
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
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}