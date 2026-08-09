import { useNavigate, Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getStoredUser, logout } from "../services/auth";

const links = [
  { to: "/instructor/dashboard", label: "Dashboard" },
  { to: "/instructor/courses", label: "My Courses" },
  { to: "/instructor/lessons", label: "Lessons" },
  { to: "/instructor/assignments", label: "Assignments" },
  { to: "/instructor/quizzes", label: "Quizzes" },
  { to: "/instructor/students", label: "Students" },
];

export default function InstructorLayout() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="d-flex">
      <Sidebar
        brandTo="/instructor/dashboard"
        links={links}
        username={user?.username}
        onLogout={handleLogout}
      />

      <div className="instructor-content flex-grow-1">
        <Outlet />
      </div>

      <style>{`
        @media (min-width: 992px) {
          .instructor-content {
            margin-left: 240px;
          }
        }
      `}</style>
    </div>
  );
}
