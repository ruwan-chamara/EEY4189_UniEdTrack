import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/admin/header.css";
import "../../styles/admin/admin-modals.css";
import logo from "../../assets/logo.png";
import { apiRequest, getStoredUser, setStoredUser } from "../../services/api";

/*
  Admin Header
  ------------
  Logo | Search bar | Admin info
*/

const Header = () => {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(
    () => getStoredUser() || { name: "W.S. Dias", title: "System Administrator" }
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then((data) => {
        if (active && data?.user) {
          setAdminUser(data.user);
          setStoredUser(data.user);
        }
      })
      .catch(() => {
        // Ignore if session expired; handled by protected routes
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      setShowResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const data = await apiRequest(
          `/admin/search?q=${encodeURIComponent(trimmed)}`
        );
        setResults(data);
        setShowResults(true);
      } catch {
        setResults(null);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const goTo = (path) => {
    setShowResults(false);
    setQuery("");
    navigate(path);
  };

  const hasAnyResults =
    results &&
    (results.users?.length > 0 ||
      results.courses?.length > 0 ||
      results.students?.length > 0 ||
      results.guides?.length > 0);

  return (
    <header className="admin-header">
      <div className="header-left">
        <img src={logo} alt="UniEdTrack Logo" className="logo" />
        <h2>Admin Portal</h2>
      </div>

      <div className="header-center">
        <div className="search-box search-box-wrapper">
          <input
            type="text"
            placeholder="Search users, courses, students..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results && setShowResults(true)}
            onBlur={() => setTimeout(() => setShowResults(false), 180)}
          />

          {showResults && results && (
            <div className="search-results-dropdown">
              {!hasAnyResults && (
                <div className="search-result-item">No matching results found.</div>
              )}

              {results.users?.length > 0 && (
                <div>
                  <div className="search-result-group-title">Users</div>
                  {results.users.map((u) => (
                    <button
                      key={u._id}
                      type="button"
                      className="search-result-item"
                      onMouseDown={() => goTo("/admin/usermanagement")}
                    >
                      {u.name} ({u.role}) - {u.email}
                    </button>
                  ))}
                </div>
              )}

              {results.courses?.length > 0 && (
                <div>
                  <div className="search-result-group-title">Courses</div>
                  {results.courses.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      className="search-result-item"
                      onMouseDown={() => goTo("/admin/coursemanagement")}
                    >
                      {c.courseCode} - {c.courseName}
                    </button>
                  ))}
                </div>
              )}

              {results.students?.length > 0 && (
                <div>
                  <div className="search-result-group-title">Students (GPA)</div>
                  {results.students.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      className="search-result-item"
                      onMouseDown={() => goTo("/admin")}
                    >
                      {s.studentId} - {s.studentName} (GPA: {Number(s.gpa).toFixed(4)})
                    </button>
                  ))}
                </div>
              )}

              {results.guides?.length > 0 && (
                <div>
                  <div className="search-result-group-title">Help Guides</div>
                  {results.guides.map((g) => (
                    <button
                      key={g._id}
                      type="button"
                      className="search-result-item"
                      onMouseDown={() => goTo("/admin/helpissues")}
                    >
                      {g.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="admin-user">
        <strong>{adminUser?.name || "W.S. Dias"}</strong>
        <span>{adminUser?.title || "System Administrator"}</span>
      </div>
    </header>
  );
};

export default Header;
