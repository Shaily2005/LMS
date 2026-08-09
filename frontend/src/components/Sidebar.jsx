import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";

export default function Sidebar({ brandTo, links, username, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar with toggle - only shown below the lg breakpoint */}
      <div className="d-flex d-lg-none align-items-center justify-content-between bg-white shadow-sm p-3 sticky-top">
        <span className="fw-bold fs-4 text-primary">LMS</span>
        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle sidebar"
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Backdrop for mobile when sidebar is open */}
      {isOpen && (
        <div
          className="d-lg-none"
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.3)",
            zIndex: 1030,
          }}
        />
      )}

      <div
        className={`bg-white shadow-sm d-flex flex-column p-3 ${isOpen ? "d-flex" : "d-none"} d-lg-flex`}
        style={{
          width: "240px",
          minWidth: "240px",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 1040,
          overflowY: "auto",
        }}
      >
        <NavLink
          to={brandTo}
          className="fw-bold fs-4 text-primary text-decoration-none mb-4 d-none d-lg-block"
        >
          LMS
        </NavLink>

        <nav className="flex-grow-1">
          <ul className="nav nav-pills flex-column gap-1">
            {links.map((link) => (
              <li className="nav-item" key={link.to}>
                <NavLink
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : "text-dark"}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-top pt-3 mt-3">
          <p className="text-muted small mb-2">{username}</p>
          <button
            className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={onLogout}
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
