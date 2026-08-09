import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Clock3, Users } from "lucide-react";
import RichTextContent from "./RichTextContent";

export default function FeaturedCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      // Public homepage section - don't use the shared `api` instance here,
      // since its interceptor attaches any token in localStorage (even a
      // stale/invalid one), which would 401 this public endpoint.
      const res = await axios.get("http://127.0.0.1:8000/api/courses/");
      setCourses(res.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-5 text-center">
        <div className="container">
          <div
            className="spinner-border text-primary"
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-5" id="courses">
      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">
            Featured Courses
          </h2>

          <p className="text-muted">
            Start learning from our most popular courses.
          </p>
        </div>

        <div className="row g-4">

          {courses.length > 0 ? (
            courses.map((course) => (

              <div className="col-lg-4" key={course.id}>

                <div
                  className="card border-0 h-100"
                  style={{
                    borderRadius: "20px",
                    overflow: "hidden",
                    boxShadow: "0 10px 30px rgba(0,0,0,.08)",
                  }}
                >

                  <img
                    src={
                      course.thumbnail
                        ? course.thumbnail
                        : `https://picsum.photos/500/300?random=${course.id}`
                    }
                    alt={course.title}
                    className="card-img-top"
                    style={{
                      height: "220px",
                      objectFit: "cover",
                    }}
                  />

                  <div className="card-body">

                    <h4 className="fw-bold">
                      {course.title}
                    </h4>

                    <RichTextContent
                      html={course.description}
                      className="text-muted"
                    />

                    <div className="d-flex justify-content-between mt-4">

                      <small>
                        <Clock3 size={18} /> Self-paced
                      </small>

                      <small>
                        <Users size={18} /> Students
                      </small>

                    </div>

                    <Link
                      to={`/courses/${course.id}`}
                      className="btn w-100 mt-4 text-white"
                      style={{
                        background: "#4F46E5",
                      }}
                    >
                      View Course
                    </Link>

                  </div>

                </div>

              </div>

            ))
          ) : (
            <div className="text-center">
              <h5>No courses available.</h5>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}