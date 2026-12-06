
import { NavLink } from "react-router-dom";
import "../../styles/admin/sidebar.css";

const Sidebar = () => {
  return (
    <aside className="sidebar">

      {/* Main Admin navigation menu */}
      <nav className="menu">

        {/* System Overview */}
        <NavLink to="/admin" end className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=6uBt1JtpuYcp&format=png&color=FFFFFF"
            alt="System Overview"
            className="menu-icon"
          />
          <span>System Overview</span>
        </NavLink>

        {/* User Management */}
        <NavLink to="/admin/usermanagement" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=92274&format=png&color=FFFFFF"
            alt="User Management"
            className="menu-icon"
          />
          <span>User Management</span>
        </NavLink>

        {/* Course Management */}
        <NavLink to="/admin/coursemanagement" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=50895&format=png&color=FFFFFF"
            alt="Course Management"
            className="menu-icon"
          />
          <span>Course Management</span>
        </NavLink>

        {/* Help and Issues */}
        <NavLink to="/admin/helpissues" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=59807&format=png&color=FFFFFF"
            alt="Help and Issues"
            className="menu-icon"
          />
          <span>Help & Issues</span>
        </NavLink>

      </nav>

      {/* Bottom navigation menu */}
      <div className="menu-bottom">

        {/* Admin Settings */}
        <NavLink to="/admin/adminsettings" className="menu-item">
          <img
            src="https://img.icons8.com/?size=22&id=14099&format=png&color=FFFFFF"
            alt="Admin Settings"
            className="menu-icon"
          />
          <span>Settings</span>
        </NavLink>

      </div>
    </aside>
  );
};

export default Sidebar;
