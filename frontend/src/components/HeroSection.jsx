import { Link } from "react-router-dom";
import { GraduationCap, BookOpen, Users } from "lucide-react";

export default function HeroSection() {
  return (
    <section
      style={{
        background: "linear-gradient(135deg,#4F46E5,#7C3AED)",
        color: "white",
        minHeight: "90vh",
        display: "flex",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative background blobs for depth */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "420px",
          height: "420px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
          filter: "blur(10px)",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "-160px",
          left: "-100px",
          width: "380px",
          height: "380px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.06)",
          filter: "blur(10px)",
        }}
      />

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div className="row align-items-center">

          {/* LEFT */}

          <div className="col-lg-6">

            <span
              className="badge bg-light text-primary px-3 py-2 mb-3 fw-medium"
              style={{ borderRadius: "50px", letterSpacing: "0.01em" }}
            >
              🎓 Modern Learning Platform
            </span>

            <h1
              className="fw-bold mb-4"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "3.5rem",
                lineHeight: "1.15",
              }}
            >
              Learn Anytime,
              <br />
              Anywhere.
            </h1>

            <p
              className="lead mb-4"
              style={{
                opacity: ".92",
                maxWidth: "520px",
              }}
            >
              Discover high-quality online courses, learn from expert instructors,
              complete assignments, take quizzes, and earn certificates—all in one
              place.
            </p>

            <div className="d-flex flex-wrap gap-3">

              <Link
                to="/register"
                className="btn btn-light btn-lg px-4 fw-semibold"
                style={{ boxShadow: "0 12px 24px rgba(0,0,0,.18)" }}
              >
                Get Started
              </Link>

              <Link
                to="/courses"
                className="btn btn-outline-light btn-lg px-4 fw-semibold"
              >
                Browse Courses
              </Link>

            </div>

          </div>

          {/* RIGHT */}

          <div className="col-lg-6 mt-5 mt-lg-0">

            <div className="row g-4">

              <div className="col-6">
                <div
                  className="bg-white p-4 text-center hover-lift"
                  style={{
                    borderRadius: "20px",
                    color: "#1E293B",
                    boxShadow: "0 20px 40px rgba(0,0,0,.2)",
                  }}
                >
                  <div className="icon-badge mb-3 mx-auto">
                    <GraduationCap size={32} color="#4F46E5" />
                  </div>

                  <h3 className="fw-bold mb-0" style={{ fontFamily: "var(--font-display)" }}>50+</h3>

                  <p className="mb-0">
                    Courses
                  </p>

                </div>
              </div>

              <div className="col-6">

                <div
                  className="bg-white p-4 text-center hover-lift"
                  style={{
                    borderRadius: "20px",
                    color: "#1E293B",
                    boxShadow: "0 20px 40px rgba(0,0,0,.2)",
                  }}
                >
                  <div className="icon-badge mb-3 mx-auto">
                    <Users size={32} color="#4F46E5" />
                  </div>

                  <h3 className="fw-bold mb-0" style={{ fontFamily: "var(--font-display)" }}>500+</h3>

                  <p className="mb-0">
                    Students
                  </p>

                </div>

              </div>

              <div className="col-12">

                <div
                  className="bg-white p-4 hover-lift"
                  style={{
                    borderRadius: "20px",
                    color: "#1E293B",
                    boxShadow: "0 20px 40px rgba(0,0,0,.2)",
                  }}
                >
                  <div className="d-flex align-items-center">

                    <div className="icon-badge flex-shrink-0">
                      <BookOpen color="#4F46E5" size={32} />
                    </div>

                    <div className="ms-3">

                      <h4 className="fw-bold mb-1" style={{ fontFamily: "var(--font-display)" }}>
                        Interactive Learning
                      </h4>

                      <p className="text-muted mb-0">
                        Video lessons, quizzes, assignments and certificates in one platform.
                      </p>

                    </div>

                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}