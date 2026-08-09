import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { loadAndStoreCurrentUser } from "../services/auth";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const res = await api.post("login/", form);
      localStorage.setItem("token", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);

      const user = await loadAndStoreCurrentUser();

      navigate(user?.role === "instructor" ? "/instructor/dashboard" : "/student/dashboard");
    } catch (err) {
      console.log(err);

      setError(
        err.response?.data?.detail ||
          "Invalid username or password."
      );
    }

    setLoading(false);
  };

  return (
    <div
      className="container d-flex flex-column justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div style={{ width: "400px" }} className="mb-3">
        <Link to="/" className="text-decoration-none" style={{ color: "#000" }}>
          &larr; Home
        </Link>
      </div>

      <div className="card shadow-lg p-4" style={{ width: "400px" }}>
        <h2 className="text-center mb-4" style={{ color: "#000" }}>
          Login
        </h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label style={{ color: "#000" }}>Username</label>

            <input
              type="text"
              className="form-control"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label style={{ color: "#000" }}>Password</label>

            <input
              type="password"
              className="form-control"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center mt-3 mb-0" style={{ color: "#000" }}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}