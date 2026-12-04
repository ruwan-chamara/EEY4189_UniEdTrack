import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../../components/admin/Header";
import Sidebar from "../../components/admin/Sidebar";
import "../../styles/admin/admindashboard.css";

/*
  Admin Dashboard Layout
  ----------------------
  This component wraps Sidebar + Header + Page content
*/

const AdminDashboard = () => {
  return (
    <div className="admin-container">
      <Header />
      <div className="admin-body">
        <Sidebar />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

