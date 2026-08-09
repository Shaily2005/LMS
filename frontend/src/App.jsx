import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import ProtectedRoute from "./components/ProtectedRoute";

// Layouts
import StudentLayout from "./layouts/StudentLayout";
import InstructorLayout from "./layouts/InstructorLayout";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentCourses from "./pages/student/Courses";
import MyCourses from "./pages/student/MyCourses";
import StudentAssignments from "./pages/student/Assignments";
import StudentQuizzes from "./pages/student/Quizzes";
import StudentProfile from "./pages/student/Profile";
import StudentCertificates from "./pages/student/Certificates";

// Instructor Pages
import InstructorDashboard from "./pages/instructor/Dashboard";
import InstructorCourses from "./pages/instructor/Courses";
import InstructorLessons from "./pages/instructor/Lessons";
import InstructorAssignments from "./pages/instructor/Assignments";
import InstructorQuizzes from "./pages/instructor/Quizzes";
import InstructorStudents from "./pages/instructor/Students";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetail />} />

        {/* Student - guarded by auth + role, wrapped in the shared nav layout */}
        <Route
          element={
            <ProtectedRoute role="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/courses" element={<StudentCourses />} />
          <Route path="/student/my-courses" element={<MyCourses />} />
          <Route path="/student/assignments" element={<StudentAssignments />} />
          <Route path="/student/quizzes" element={<StudentQuizzes />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/certificates" element={<StudentCertificates />} />
        </Route>

        {/* Instructor - guarded by auth + role, wrapped in the shared nav layout */}
        <Route
          element={
            <ProtectedRoute role="instructor">
              <InstructorLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
          <Route path="/instructor/courses" element={<InstructorCourses />} />
          <Route path="/instructor/lessons" element={<InstructorLessons />} />
          <Route path="/instructor/assignments" element={<InstructorAssignments />} />
          <Route path="/instructor/quizzes" element={<InstructorQuizzes />} />
          <Route path="/instructor/students" element={<InstructorStudents />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
