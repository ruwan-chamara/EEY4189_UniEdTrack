import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Signup from "./Signup.jsx";
import Login from "./Login.jsx";
import Dashboard from './Dashboard.jsx';
import ForgotPassword from './Forgot.jsx';
// Import new Issues discussion board page
import Issues from "./pages/Issues.jsx";


function App() {
  return (
      <BrowserRouter>
        {/* Outer flex wrapper splits the screen into a left panel and main content area */}
      <div style={{ display: "flex", minHeight: "100vh" }}>
        {/* Left-side navigation panel (matching the earlier sidebar layout) */}
        <aside
          aria-label="Sidebar Navigation"
          style={{
            width: "215px",
            padding: "18px 14px",
            borderRight: "1px solid #ddd",
            backgroundColor: "#f8f9fa",
          }}
        >
          <div style={{ fontWeight: "700", marginBottom: "16px" }}>
            UniEdTrack
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/issues">Issues / Discussion</Link>
          </nav>
        </aside>

        {/* main area where the active route page renders */}
        <main style={{ flex: 1, padding: "16px" }}>
          <Routes>
            <Route path='/' element={<Login />} />         
            <Route path='/register' element={<Signup />} />
            <Route path='/login' element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            {/* Discussion board route opened from the left-side panel */}
            <Route path="/issues" element={<Issues />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App