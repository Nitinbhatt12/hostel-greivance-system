// frontend/src/pages/StudentDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintList from '../components/ComplaintList';

function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
    fetchCategories();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get('/api/complaints');
      setComplaints(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch complaints');
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/admin/categories');
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const handleNewComplaint = async (complaintData) => {
    try {
      const formData = new FormData();
      Object.keys(complaintData).forEach(key => {
        formData.append(key, complaintData[key]);
      });

      await axios.post('/api/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Complaint submitted successfully!');
      setShowForm(false);
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to submit complaint');
    }
  };

  if (loading) {
    return <div className="loading">Loading complaints...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          File New Complaint
        </button>
      </div>

      {showForm && (
        <ComplaintForm 
          categories={categories}
          onSubmit={handleNewComplaint}
          onCancel={() => setShowForm(false)}
        />
      )}

      <ComplaintList complaints={complaints} />
    </div>
  );
}

export default StudentDashboard;