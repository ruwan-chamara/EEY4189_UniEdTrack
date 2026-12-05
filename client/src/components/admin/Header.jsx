
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Import existing CSS files
import "../../styles/admin/header.css";
import "../../styles/admin/admin-modals.css";

// Import the UniEdTrack logo
import logo from "../../assets/logo.png";

const Header = () => {
  // Used to navigate between Admin pages
  const navigate = useNavigate();

  // Temporary Admin details for frontend development
  const adminUser = {
    name: "W.S. Dias",
    title: "System Administrator",
  };

  // Search box states
  const [query, setQuery] = useState("");

  // Navigate to the selected Admin page
  const goTo = (path) => {
    setQuery("");
    navigate(path);
  };

  return (
    <header className="admin-header">

      {/* Left side: Logo and Portal title */}
      <div className="header-left">
        <img src={logo} alt="UniEdTrack Logo" className="logo" />
        <h2>Admin Portal</h2>
      </div>

      {/* Center: Search box */}
      <div className="header-center">
        <div className="search-box search-box-wrapper">
          <input
            type="text"
            placeholder="Search users, courses, students..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Right side: Admin information */}
      <div className="admin-user">
        <strong>{adminUser.name}</strong>
        <span>{adminUser.title}</span>
      </div>

    </header>
  );
};

export default Header;
