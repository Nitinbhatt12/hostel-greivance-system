// frontend/src/components/Navbar.js
import React from 'react';
import { useAuth } from '../context/AuthContext';
import Notifications from './Notifications';

function Navbar() {
  const { user, logout } = useAuth();

  const getRoleDisplay = (role) => {
    const roleMap = {
      student: 'Student',
      admin: 'Administrator',
      worker: 'Maintenance Staff'
    };
    return roleMap[role] || role;
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <h2>VNIT Hostel Grievance System</h2>
      </div>
      
      <div className="nav-links">
        <span className="user-info">
          Welcome, <strong>{user.name}</strong> ({getRoleDisplay(user.role)})
        </span>
        
        <Notifications />
        
        <button 
          className="btn btn-secondary"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;