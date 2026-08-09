import { Link } from "react-router-dom";

export default function CourseCard({ course }) {
  return (
    <div className="col-md-4 mb-4">
      <div className="card h-100 shadow-sm">

        {course.thumbnail && (
          <img
            src={`http://127.0.0.1:8000${course.thumbnail}`}
            className="card-img-top"
            alt={course.title}
            style={{ height: "220px", objectFit: "cover" }}
          />
        )}

        <div className="card-body d-flex flex-column">
          <h5>{course.title}</h5>

          <p className="text-muted">
            {course.description}
          </p>

          <Link
            to={`/courses/${course.id}`}
            className="btn btn-primary mt-auto"
          >
            View Course
          </Link>
        </div>

      </div>
    </div>
  );
}