import "bootstrap/dist/css/bootstrap.min.css"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "react-hot-toast"

import Signup from "./Signup.jsx"
import Login from "./Login.jsx"
import ForgotPassword from "./Forgot.jsx"
import Dashboard from "./Dashboard"
import ProtectedRoute from "./ProtectedRoute.jsx"

import AdminDashboard from "./pages/admin/AdminDashboard"
import SystemOverview from "./pages/admin/SystemOverview"
import CourseManagement from "./pages/admin/CourseManagement"
import UserManagement from "./pages/admin/UserManagement"
import HelpIssues from "./pages/admin/HelpIssues"
import AdminSettings from "./pages/admin/AdminSettings"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Student dashboard (must be logged in) */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />

        {/* Admin area (must be logged in AND be an admin) */}
        <Route
          path="/admin"
          element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>}
        >
          <Route index element={<SystemOverview />} />
          <Route path="coursemanagement" element={<CourseManagement />} />
          <Route path="usermanagement" element={<UserManagement />} />
          <Route path="helpissues" element={<HelpIssues />} />
          <Route path="adminsettings" element={<AdminSettings />} />
        </Route>

        {/* Old address: send people to the new one */}
        <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
      </Routes>

      <Toaster position="top-right" />
    </BrowserRouter>
  )
}

export default App