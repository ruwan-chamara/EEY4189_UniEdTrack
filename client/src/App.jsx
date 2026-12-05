
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/AdminDashboard";
import SystemOverview from "./pages/admin/SystemOverview";
import UserManagement from "./pages/admin/UserManagement";
import CourseManagement from "./pages/admin/CourseManagement";
import HelpIssues from "./pages/admin/HelpIssues";
import AdminSettings from "./pages/admin/AdminSettings";

// Main application component
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect the home page to the Admin Dashboard */}
        <Route path="/" element={<Navigate to="/admin" replace />} />

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<AdminDashboard />}>
          {/* Default Admin page */}
          <Route index element={<SystemOverview />} />

          {/* Admin navigation pages */}
          <Route path="usermanagement" element={<UserManagement />} />
          <Route path="coursemanagement" element={<CourseManagement />} />
          <Route path="helpissues" element={<HelpIssues />} />
          <Route path="adminsettings" element={<AdminSettings />} />
        </Route>

        {/* Redirect unknown URLs to Admin Dashboard */}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
