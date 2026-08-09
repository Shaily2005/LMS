import { useNavigate, Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getStoredUser, logout } from "../services/auth";

const links = [
  { to: "/student/dashboard", label: "Dashboard" },
  { to: "/student/courses", label: "Browse Courses" },
  { to: "/student/my-courses", label: "My Courses" },
  { to: "/student/assignments", label: "Assignments" },
  { to: "/student/quizzes", label: "Quizzes" },
  { to: "/student/certificates", label: "Certificates" },
  { to: "/student/profile", label: "Profile" },
];

export default function StudentLayout() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="d-flex">
      <Sidebar
        brandTo="/student/dashboard"
        links={links}
        username={user?.username}
        onLogout={handleLogout}
      />

      <div className="student-content flex-grow-1">
        <Outlet />
      </div>

      <style>{`
        @media (min-width: 992px) {
          .student-content {
            margin-left: 240px;
          }
        }
      `}</style>
    </div>
  );
}
