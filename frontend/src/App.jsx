// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppContent />
          <ToastContainer position="top-right" autoClose={3000} />
        </div>
      </Router>
    </AuthProvider>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to={`/${user.role}/dashboard`} />} 
        />
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to={`/${user.role}/dashboard`} />} 
        />
        <Route 
          path="/student/dashboard" 
          element={user && user.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/dashboard" 
          element={user && user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/worker/dashboard" 
          element={user && user.role === 'worker' ? <WorkerDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/" 
          element={<Navigate to={user ? `/${user.role}/dashboard` : '/login'} />} 
        />
      </Routes>
    </>
  );
}

export default App;