import { Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import { Login } from "./pages/Auth.jsx";
import { useAuth } from './auth.jsx';

// Import new Issues discussion board page
import Issues from "./pages/Issues.jsx";

function Shell() {
  const {user, logout} = useAuth();
  const nav = useNavigate();
  const isStudent = user.role === 'student';
  const issuesPath = isStudent ? '/help' : '/issues';

  return (
    <div className="shell">
      <nav className="side" aria-label ="Main">
        <div className= "brand">
          UniEd<span>Track</span>
          <small> {user.role} </small>
        </div>
        <NavLink to={issuesPath}>
          {isStudent ? 'Help & Issues' : 'Issues'}
        </NavLink>
        <div className="grow" />
        <button
          onClick={() => {
            logout();
            nav('/login');
          }}>
          Log out
        </button>
      </nav>
      
      <main className="main">
        <div className="top">
          <div className="who">
            {user.name}
            <small> {user.studentId || user.role}</small>
          </div>
        </div>
        <Routes>
          <Route path="/help" element= {<Issues />} />
          <Route path="/issues" element= {<Issues />} />
          <Route path="*" element= {<Navigate to={issuesPath} />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const {user} = useAuth();
  return (
    <Routes>
      <Route path="/login" element = {user ? <Navigate to="/" /> : <Login />} />
      <Route path="/*" element= {user ? <Shell /> : <Navigate to="/login" />} />
    </Routes>
  );
}