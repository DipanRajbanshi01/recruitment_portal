import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PrivateRoute from './components/common/PrivateRoute';

import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';

import SeekerDashboard from './pages/seeker/SeekerDashboard';
import MyApplications from './pages/seeker/MyApplications';
import EditProfile from './pages/seeker/EditProfile';

import EmployerDashboard from './pages/employer/EmployerDashboard';
import PostJob from './pages/employer/PostJob';
import PostJobEdit from './pages/employer/PostJobEdit';
import ManageJobs from './pages/employer/ManageJobs';
import ViewApplications from './pages/employer/ViewApplications';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageAllJobs from './pages/admin/ManageAllJobs';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('darkMode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('darkMode', darkMode);
    } catch {}
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route
            path="/seeker/dashboard"
            element={
              <PrivateRoute allowedRoles={['seeker']}>
                <SeekerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/seeker/applications"
            element={
              <PrivateRoute allowedRoles={['seeker']}>
                <MyApplications />
              </PrivateRoute>
            }
          />
          <Route
            path="/seeker/profile"
            element={
              <PrivateRoute allowedRoles={['seeker']}>
                <EditProfile />
              </PrivateRoute>
            }
          />

          <Route
            path="/employer/dashboard"
            element={
              <PrivateRoute allowedRoles={['employer']}>
                <EmployerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/employer/post-job"
            element={
              <PrivateRoute allowedRoles={['employer']}>
                <PostJob />
              </PrivateRoute>
            }
          />
          <Route
            path="/employer/post-job/:id"
            element={
              <PrivateRoute allowedRoles={['employer']}>
                <PostJobEdit />
              </PrivateRoute>
            }
          />
          <Route
            path="/employer/jobs"
            element={
              <PrivateRoute allowedRoles={['employer']}>
                <ManageJobs />
              </PrivateRoute>
            }
          />
          <Route
            path="/employer/applications"
            element={
              <PrivateRoute allowedRoles={['employer']}>
                <ViewApplications />
              </PrivateRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <ManageUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <ManageAllJobs />
              </PrivateRoute>
            }
          />

          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
