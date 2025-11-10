// frontend/src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showAssignment, setShowAssignment] = useState(false);

  useEffect(() => {
    fetchComplaints();
    fetchWorkers();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get('/api/complaints');
      setComplaints(response.data);
    } catch (error) {
      toast.error('Failed to fetch complaints');
    }
  };

  const fetchWorkers = async () => {
    try {
      const response = await axios.get('/api/admin/workers');
      setWorkers(response.data);
    } catch (error) {
      toast.error('Failed to fetch workers');
    }
  };

  const handleAssign = async (workerId) => {
    try {
      await axios.post('/api/admin/assign', {
        complaint_id: selectedComplaint.id,
        worker_id: workerId
      });

      toast.success('Complaint assigned successfully');
      setShowAssignment(false);
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to assign complaint');
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'badge-warning',
      assigned: 'badge-info',
      in_progress: 'badge-primary',
      resolved: 'badge-success',
      closed: 'badge-secondary',
      rejected: 'badge-danger'
    };
    return `badge ${statusClasses[status] || 'badge-secondary'}`;
  };

  const getPriorityBadge = (priority) => {
    const priorityClasses = {
      low: 'badge-low',
      medium: 'badge-medium',
      high: 'badge-high',
      emergency: 'badge-emergency'
    };
    return `badge ${priorityClasses[priority] || 'badge-medium'}`;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="stats">
          <div className="stat-card">
            <h3>{complaints.length}</h3>
            <p>Total Complaints</p>
          </div>
          <div className="stat-card">
            <h3>{complaints.filter(c => c.status === 'pending').length}</h3>
            <p>Pending</p>
          </div>
          <div className="stat-card">
            <h3>{complaints.filter(c => c.status === 'resolved').length}</h3>
            <p>Resolved</p>
          </div>
        </div>
      </div>

      <div className="complaints-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Student</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map(complaint => (
              <tr key={complaint.id}>
                <td>#{complaint.id}</td>
                <td>{complaint.title}</td>
                <td>{complaint.student_name}</td>
                <td>{complaint.category_name}</td>
                <td>
                  <span className={getPriorityBadge(complaint.priority)}>
                    {complaint.priority}
                  </span>
                </td>
                <td>
                  <span className={getStatusBadge(complaint.status)}>
                    {complaint.status.replace('_', ' ')}
                  </span>
                </td>
                <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                <td>
                  <button 
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      setSelectedComplaint(complaint);
                      setShowAssignment(true);
                    }}
                    disabled={complaint.status !== 'pending'}
                  >
                    Assign
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAssignment && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Assign Complaint to Worker</h2>
            <p><strong>Complaint:</strong> {selectedComplaint.title}</p>
            <div className="workers-list">
              {workers.map(worker => (
                <div key={worker.id} className="worker-card">
                  <h4>{worker.name}</h4>
                  <p>Department: {worker.department}</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleAssign(worker.id)}
                  >
                    Assign
                  </button>
                </div>
              ))}
            </div>
            <button 
              className="btn btn-secondary"
              onClick={() => setShowAssignment(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;