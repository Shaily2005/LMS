import { useEffect, useState } from "react";
import api from "../../services/api";
import { getStoredUser } from "../../services/auth";

export default function Profile() {
  const storedUser = getStoredUser();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!storedUser?.id) {
      setLoading(false);
      return;
    }
    api
      .get(`users/${storedUser.id}/`)
      .then((res) => setForm(res.data))
      .catch(() => setError("Could not load your profile."))
      .finally(() => setLoading(false));
  }, [storedUser?.id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.patch(`users/${storedUser.id}/`, {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
      });
      setForm(res.data);
      setSuccess("Profile updated.");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save your profile.");
    } finally {
      setSaving(false);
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

  if (!form) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">
          {error || "Could not load your profile."}
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <h1 className="mb-4">My Profile</h1>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="card shadow-sm">
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label text-muted">Username</label>
                <input
                  className="form-control"
                  value={form.username}
                  disabled
                />
              </div>

              <div className="mb-3">
                <label className="form-label text-muted">Role</label>
                <input
                  className="form-control"
                  value={form.role}
                  disabled
                />
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-12 col-sm-6 mb-3">
                    <label className="form-label">First Name</label>
                    <input
                      className="form-control"
                      name="first_name"
                      value={form.first_name || ""}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-sm-6 mb-3">
                    <label className="form-label">Last Name</label>
                    <input
                      className="form-control"
                      name="last_name"
                      value={form.last_name || ""}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={form.email || ""}
                    onChange={handleChange}
                  />
                </div>

                <button className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}