import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
      <div className="container">

        <Link className="navbar-brand fw-bold fs-3 text-primary" to="/">
          LMS
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbar">

          <ul className="navbar-nav mx-auto">

            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/courses">
                Courses
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/#features">
                Features
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/#testimonials">
                Testimonials
              </Link>
            </li>

          </ul>

          <div className="d-flex gap-2">

            <Link to="/login" className="btn btn-outline-primary">
              Login
            </Link>

            <Link to="/register" className="btn btn-primary">
              Register
            </Link>

          </div>

        </div>
      </div>
    </nav>
  );
}