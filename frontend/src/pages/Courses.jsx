import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import RichTextContent from "../components/RichTextContent";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Public page - no auth token attached, so a stale/invalid token in
    // localStorage can't turn this into a 401 for visitors browsing courses.
    axios
      .get("http://127.0.0.1:8000/api/courses/")
      .then((res) => setCourses(res.data))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter((c) =>
    `${c.title} ${c.instructor}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container py-5">
      <Link to="/" className="text-decoration-none">
        &larr; Back to Home
      </Link>

      <div className="d-flex justify-content-between align-items-center my-4 flex-wrap gap-2">
        <h1 className="mb-0">All Courses</h1>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: "300px" }}
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-muted">No courses match your search.</p>
      ) : (
        <div className="row g-4">
          {filtered.map((course) => (
            <div className="col-md-4" key={course.id}>
              <div className="card h-100 shadow-sm">
                <img
                  src={
                    course.thumbnail
                      ? course.thumbnail
                      : `https://picsum.photos/500/300?random=${course.id}`
                  }
                  className="card-img-top"
                  alt={course.title}
                  style={{ height: "180px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <h5>{course.title}</h5>
                  <p className="text-muted small mb-1">
                    Instructor: {course.instructor}
                  </p>
                  <RichTextContent
                    html={course.description}
                    className="text-muted flex-grow-1"
                  />
                  <Link
                    to={`/courses/${course.id}`}
                    className="btn btn-primary mt-auto"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}