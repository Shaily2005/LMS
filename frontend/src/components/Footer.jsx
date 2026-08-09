import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      className="text-white py-5"
      style={{
        background: "#111827",
      }}
    >
      <div className="container">

        <div className="row">

          <div className="col-lg-4">

            <div className="d-flex align-items-center mb-3">

              <GraduationCap
                size={35}
                color="#4F46E5"
              />

              <h3 className="ms-2 mb-0">
                LMS
              </h3>

            </div>

            <p className="text-light">
              A modern learning management system built
              for students and instructors.
            </p>

          </div>

          <div className="col-lg-4">

            <h5>Quick Links</h5>

            <ul className="list-unstyled">

              <li>
                <Link to="/" className="text-light text-decoration-none">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/courses" className="text-light text-decoration-none">
                  Courses
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-light text-decoration-none">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-light text-decoration-none">
                  Register
                </Link>
              </li>

            </ul>

          </div>

          <div className="col-lg-4">

            <h5>Contact</h5>

            <p>Email: support@lms.com</p>

            <p>Phone: +977 98XXXXXXXX</p>

          </div>

        </div>

        <hr />

        <p className="text-center mb-0">
          © 2026 Learning Management System.
          All Rights Reserved.
        </p>

      </div>
    </footer>
  );
}