import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Dashboard from "./Dashboard.jsx";
import ForgotPassword from "./Forgot.jsx";
import Login from "./Login.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";
import CourseManagement from "./pages/admin/CourseManagement.jsx";
import HelpIssues from "./pages/admin/HelpIssues.jsx";
import SystemOverview from "./pages/admin/SystemOverview.jsx";
import UserManagement from "./pages/admin/UserManagement.jsx";

function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<SystemOverview />} />
            <Route path="coursemanagement" element={<CourseManagement />} />
            <Route path="usermanagement" element={<UserManagement />} />
            <Route path="helpissues" element={<HelpIssues />} />
            <Route path="adminsettings" element={<AdminSettings />} />
          </Route>
          <Route path="/admin-dashboard" element={<AdminDashboard />}>
          <Route index element={<SystemOverview />} />
            <Route path="coursemanagement" element={<CourseManagement />} />
            <Route path="usermanagement" element={<UserManagement />} />
            <Route path="helpissues" element={<HelpIssues />} />
            <Route path="adminsettings" element={<AdminSettings />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster position="top-right" />
      </>
    </BrowserRouter>
  );
}

export default App;
