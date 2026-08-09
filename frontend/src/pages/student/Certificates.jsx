import { useEffect, useState } from "react";
import api from "../../services/api";
import { Award, Calendar, ShieldCheck, Printer } from "lucide-react";

const CERT_FONT_LINK_ID = "cert-font-playfair";

function ensureCertFont() {
  if (document.getElementById(CERT_FONT_LINK_ID)) return;
  const link = document.createElement("link");
  link.id = CERT_FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap";
  document.head.appendChild(link);
}

function CertificateCard({ studentName, courseTitle, issuedAt, certificateId, isSample }) {
  return (
    <div
      className="position-relative bg-white mx-auto"
      style={{
        maxWidth: "720px",
        borderRadius: "12px",
        padding: "3px",
        background: "linear-gradient(135deg,#4F46E5,#7C3AED)",
        boxShadow: "0 20px 50px rgba(79,70,229,.18)",
      }}
    >
      {isSample && (
        <span
          className="badge position-absolute"
          style={{
            top: "14px",
            right: "14px",
            background: "rgba(0,0,0,.55)",
            color: "#fff",
            borderRadius: "50px",
            padding: "5px 12px",
            zIndex: 2,
          }}
        >
          Sample preview
        </span>
      )}

      <div
        className="position-relative text-center"
        style={{
          background: "#fffdf9",
          borderRadius: "10px",
          padding: "48px 40px",
          overflow: "hidden",
        }}
      >
        {/* corner flourishes */}
        {[
          { top: 14, left: 14, borderWidth: "3px 0 0 3px" },
          { top: 14, right: 14, borderWidth: "3px 3px 0 0" },
          { bottom: 14, left: 14, borderWidth: "0 0 3px 3px" },
          { bottom: 14, right: 14, borderWidth: "0 3px 3px 0" },
        ].map((pos, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              width: 34,
              height: 34,
              borderColor: "#c9a24b",
              borderStyle: "solid",
              ...pos,
            }}
          />
        ))}

        <div
          className="d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#c9a24b,#e8cf8a)",
            boxShadow: "0 8px 20px rgba(201,162,75,.4)",
          }}
        >
          <Award size={32} color="#fff" />
        </div>

        <p
          className="text-uppercase mb-1"
          style={{ letterSpacing: "3px", color: "#c9a24b", fontSize: "0.8rem", fontWeight: 600 }}
        >
          Certificate of Completion
        </p>

        <h2
          className="mb-3"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: "#1E1B2E",
            fontWeight: 700,
          }}
        >
          {courseTitle}
        </h2>

        <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
          This certifies that
        </p>

        <h3
          className="mb-3"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: "#4F46E5",
            fontWeight: 700,
          }}
        >
          {studentName}
        </h3>

        <p className="text-muted mx-auto" style={{ maxWidth: "440px", fontSize: "0.95rem" }}>
          has successfully completed all coursework, assignments and assessments
          required for this course on the LMS platform.
        </p>

        <hr className="my-4" style={{ borderColor: "#eee2c8", opacity: 1 }} />

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="text-start d-flex align-items-center gap-2">
            <Calendar size={16} color="#c9a24b" />
            <div>
              <p className="text-muted small mb-0">Issued on</p>
              <p className="fw-semibold mb-0">{issuedAt}</p>
            </div>
          </div>

          <div className="text-end d-flex align-items-center gap-2">
            <div>
              <p className="text-muted small mb-0">Certificate ID</p>
              <p className="fw-semibold mb-0 font-monospace">{certificateId}</p>
            </div>
            <ShieldCheck size={16} color="#c9a24b" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    ensureCertFont();

    api
      .get("certificates/")
      .then((res) => setCertificates(res.data))
      .catch((err) =>
        setError(err.response?.data?.detail || "Could not load your certificates.")
      )
      .finally(() => setLoading(false));
  }, []);

  const sampleCertificate = {
    studentName: "Shaily Rai",
    courseTitle: "React for Beginners",
    issuedAt: new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    certificateId: "LMS-CERT-A1B2C3",
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="text-center mb-5">
        <span
          className="badge px-3 py-2 mb-3 fw-medium"
          style={{ background: "rgba(79,70,229,.1)", color: "#4F46E5", borderRadius: "50px" }}
        >
          Achievements
        </span>
        <h1 className="fw-bold" style={{ fontFamily: "var(--font-display, inherit)" }}>
          My Certificates
        </h1>
        <p className="text-muted">Certificates you've earned by completing courses.</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : certificates.length === 0 ? (
        <>
          <p className="text-muted text-center mb-4">
            You haven't earned any certificates yet. Complete every lesson in a
            course to automatically earn one — here's a preview of what it'll look like.
          </p>
          <CertificateCard {...sampleCertificate} isSample />
        </>
      ) : (
        <div className="d-flex flex-column gap-4">
          {certificates.map((cert) => (
            <div key={cert.id}>
              <CertificateCard
                studentName={cert.student}
                courseTitle={cert.course_title}
                issuedAt={new Date(cert.issued_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                certificateId={cert.certificate_id}
              />
              <div className="text-center mt-3">
                <button
                  className="btn btn-outline-primary btn-sm px-3 d-inline-flex align-items-center gap-2"
                  onClick={() => window.print()}
                >
                  <Printer size={14} />
                  Print
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}