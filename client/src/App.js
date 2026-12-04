import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { getStoredUser, getToken } from "./services/api";

// LOGIN
import Login from "./pages/Login";

// ADMIN
import AdminDashboard from "./pages/admin/AdminDashboard";
import SystemOverview from "./pages/admin/SystemOverview";
import UserManagement from "./pages/admin/UserManagement";
import CourseManagement from "./pages/admin/CourseManagement";
import HelpIssues from "./pages/admin/HelpIssues";
import AdminSettings from "./pages/admin/AdminSettings";


// Check whether the logged-in user is an Admin.
function RequireAdmin({ children }) {
  const token = getToken();
  const user = getStoredUser();

  if (!token || !user || user.role !== "Admin") {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Main application component
function App() {
  return (
    <BrowserRouter>
      <Routes>

          {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Login route */}
        <Route path="/login" element={<Login />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        >
          <Route index element={<SystemOverview />} />
          <Route path="usermanagement" element={<UserManagement />} />
          <Route path="coursemanagement" element={<CourseManagement />} />
          <Route path="helpissues" element={<HelpIssues />} />
          <Route path="adminsettings" element={<AdminSettings />} />
        </Route>

         {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
