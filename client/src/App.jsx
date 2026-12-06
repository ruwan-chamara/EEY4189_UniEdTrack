import Signup from "./Signup.jsx"
import "bootstrap/dist/css/bootstrap.min.css"
import Login from "./Login.jsx"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Dashboard from './Dashboard';
import ForgotPassword from './Forgot.jsx'
import { Toaster } from 'react-hot-toast';
import AdminDashboard from "./pages/admin/AdminDashboard";
import SystemOverview from "./pages/admin/SystemOverview";
import CourseManagement from "./pages/admin/CourseManagement";
import UserManagement from "./pages/admin/UserManagement";
import HelpIssues from "./pages/admin/HelpIssues";
import AdminSettings from "./pages/admin/AdminSettings";



function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
  <Route path='/' element={<Login />} />
  <Route path='/register' element={<Signup />} />
  <Route path='/login' element={<Login />} />
  <Route path='/dashboard' element={<Dashboard />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />

  <Route path="/admin" element={<AdminDashboard />}>
    <Route index element={<SystemOverview />} />
    <Route path="coursemanagement" element={<CourseManagement />} />
    <Route path="usermanagement" element={<UserManagement />} />
    <Route path="helpissues" element={<HelpIssues />} />
    <Route path="adminsettings" element={<AdminSettings />} />
    </Route>

    <Route path="/admin-dashboard" element={<AdminDashboard />}>
    <Route index element={<SystemOverview />} />
    <Route path="coursemanagement" element={<CourseManagement />} />
    <Route path="usermanagement" element={<UserManagement />} />
    <Route path="helpissues" element={<HelpIssues />} />
    <Route path="adminsettings" element={<AdminSettings />} />
    </Route>
     </Routes>
          
          
         <Toaster position="top-right" />

      </BrowserRouter>
    </div>
  )
}

export default App;