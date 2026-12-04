import { NavLink, useNavigate } from "react-router-dom";
import "../../styles/admin/sidebar.css";
import { apiRequest, clearAuth } from "../../services/api";

/*
  Admin Sidebar
  -------------
  Navigation menu
*/

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Clear local auth even if token already expired
    } finally {
      clearAuth();
      navigate("/login");
    }
  };

  return (
    <aside className="sidebar">
      <nav className="menu">
        <NavLink to="/admin" end className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=6uBt1JtpuYcp&format=png&color=FFFFFF"
            alt="SystemOverview"
            className="menu-icon"
          />
          <span>System Overview</span>
        </NavLink>

        <NavLink to="/admin/usermanagement" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=92274&format=png&color=FFFFFF"
            alt="UserManagement"
            className="menu-icon"
          />
          <span>User Management</span>
        </NavLink>

        <NavLink to="/admin/coursemanagement" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=50895&format=png&color=FFFFFF"
            alt="CourseManagement"
            className="menu-icon"
          />
          <span>Course Management</span>
        </NavLink>

        <NavLink to="/admin/helpissues" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=59807&format=png&color=FFFFFF"
            alt="HelpIssues"
            className="menu-icon"
          />
          <span>Help & Issues</span>
        </NavLink>
      </nav>

      <div className="menu-bottom">
        <NavLink to="/admin/adminsettings" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=14099&format=png&color=FFFFFF"
            alt="AdminSettings"
            className="menu-icon"
          />
          <span>Settings</span>
        </NavLink>

        <button type="button" className="menu-item logout" onClick={handleLogout}>
          <img
            src="https://img.icons8.com/?size=22&id=VTOU0AOwSnkY&format=png&color=FFFFFF"
            alt="Logout"
            className="menu-icon"
          />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
