import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthProvider.jsx";
import { AppShell } from "./components/AppShell.jsx";
import { Protected, RoleHome, StudentGate, TeacherGate } from "./routes/guards.jsx";

/* Public */
import Landing from "./pages/public/Landing.jsx";
import Login from "./pages/public/Login.jsx";
import TeacherRegister from "./pages/public/TeacherRegister.jsx";
import StudentRegister from "./pages/public/StudentRegister.jsx";
import AcademyHome from "./pages/public/AcademyHome.jsx";
import AcademyDirectory from "./pages/public/AcademyDirectory.jsx";
import NotFound from "./pages/public/NotFound.jsx";

/* Student */
import StudentOverview from "./pages/student/Overview.jsx";
import StudentBrowse from "./pages/student/Browse.jsx";
import StudentCourse from "./pages/student/CourseDetail.jsx";
import StudentLearning from "./pages/student/MyLearning.jsx";
import StudentLearn from "./pages/student/Learn.jsx";
import StudentPayments from "./pages/student/Payments.jsx";
import StudentProfile from "./pages/student/Profile.jsx";
import StudentHelp from "./pages/student/Help.jsx";
import StudentAcademies from "./pages/student/Academies.jsx";

/* Teacher */
import TeacherOverview from "./pages/teacher/Overview.jsx";
import TeacherCourses from "./pages/teacher/Courses.jsx";
import TeacherCourseEditor from "./pages/teacher/CourseEditor.jsx";
import TeacherAccessRequests from "./pages/teacher/AccessRequests.jsx";
import TeacherStudents from "./pages/teacher/Students.jsx";
import TeacherEnrollments from "./pages/teacher/Enrollments.jsx";
import TeacherAssistants from "./pages/teacher/Assistants.jsx";
import TeacherBranding from "./pages/teacher/Branding.jsx";
import TeacherSubscription from "./pages/teacher/Subscription.jsx";
import TeacherApplication from "./pages/teacher/Application.jsx";
import AccountSettings from "./pages/shared/AccountSettings.jsx";

/* Admin */
import AdminOverview from "./pages/admin/Overview.jsx";
import AdminApplications from "./pages/admin/Applications.jsx";
import AdminAcademies from "./pages/admin/Academies.jsx";
import AdminPlans from "./pages/admin/Plans.jsx";
import AdminAudit from "./pages/admin/Audit.jsx";
import AdminSettings from "./pages/admin/Settings.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function TeacherIndex() {
  const { user } = useAuth();
  return user?.role === "assistant" ? <Navigate to="/teacher/courses" replace /> : <TeacherOverview />;
}

function OwnerOnly() {
  const { user } = useAuth();
  if (user?.role === "assistant") return <Navigate to="/teacher/courses" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register/teacher" element={<TeacherRegister />} />
        <Route path="/academies" element={<AcademyDirectory />} />
        <Route path="/a/:slug" element={<AcademyHome />} />
        <Route path="/a/:slug/login" element={<Login />} />
        <Route path="/a/:slug/register" element={<StudentRegister />} />
        <Route path="/app" element={<RoleHome />} />

        <Route path="/student" element={<Protected roles={["student"]} />}>
          <Route element={<AppShell />}>
            <Route path="academies" element={<StudentAcademies />} />
          </Route>
          <Route element={<StudentGate />}>
            <Route element={<AppShell />}>
              <Route index element={<StudentOverview />} />
              <Route path="browse" element={<StudentBrowse />} />
              <Route path="browse/:courseId" element={<StudentCourse />} />
              <Route path="learning" element={<StudentLearning />} />
              <Route path="learning/:courseId" element={<StudentLearn />} />
              <Route path="payments" element={<StudentPayments />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="settings" element={<AccountSettings />} />
              <Route path="help" element={<StudentHelp />} />
            </Route>
          </Route>
        </Route>

        <Route path="/teacher/application" element={<Protected roles={["owner"]} />}>
          <Route index element={<TeacherApplication />} />
        </Route>

        <Route path="/teacher" element={<Protected roles={["owner", "assistant"]} />}>
          <Route element={<TeacherGate />}>
            <Route element={<AppShell />}>
              <Route index element={<TeacherIndex />} />
              <Route path="courses" element={<TeacherCourses />} />
              <Route path="courses/:courseId" element={<TeacherCourseEditor />} />
              <Route path="students" element={<TeacherStudents />} />
              <Route path="access-requests" element={<TeacherAccessRequests />} />
              <Route element={<OwnerOnly />}>
                <Route path="enrollments" element={<TeacherEnrollments />} />
                <Route path="assistants" element={<TeacherAssistants />} />
                <Route path="branding" element={<TeacherBranding />} />
                <Route path="subscription" element={<TeacherSubscription />} />
              </Route>
              <Route path="settings" element={<AccountSettings />} />
            </Route>
          </Route>
        </Route>

        <Route path="/admin" element={<Protected roles={["superadmin"]} />}>
          <Route element={<AppShell />}>
            <Route index element={<AdminOverview />} />
            <Route path="applications" element={<AdminApplications />} />
            <Route path="academies" element={<AdminAcademies />} />
            <Route path="plans" element={<AdminPlans />} />
            <Route path="audit" element={<AdminAudit />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
