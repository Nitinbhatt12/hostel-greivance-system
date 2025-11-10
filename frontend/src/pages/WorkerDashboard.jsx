// frontend/src/pages/WorkerDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

function WorkerDashboard() {
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignedTasks();
    fetchCompletedTasks();
  }, []);

  const fetchAssignedTasks = async () => {
    try {
      const response = await axios.get('/api/worker/tasks');
      setAssignedTasks(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch assigned tasks');
      setLoading(false);
    }
  };

  const fetchCompletedTasks = async () => {
    try {
      const response = await axios.get('/api/worker/completed-tasks');
      setCompletedTasks(response.data);
    } catch (error) {
      toast.error('Failed to fetch completed tasks');
    }
  };

  const handleStatusUpdate = async (taskId, status, proofImage = null) => {
    try {
      const formData = new FormData();
      formData.append('status', status);
      formData.append('description', `Status updated to ${status}`);
      if (proofImage) {
        formData.append('image', proofImage);
      }

      await axios.put(`/api/worker/tasks/${taskId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Task status updated successfully!');
      setShowUpdateForm(false);
      setSelectedTask(null);
      fetchAssignedTasks();
      fetchCompletedTasks();
    } catch (error) {
      toast.error('Failed to update task status');
    }
  };

  const markAsCompleted = async (taskId, proofImage) => {
    await handleStatusUpdate(taskId, 'resolved', proofImage);
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Worker Dashboard</h1>
        <div className="stats">
          <div className="stat-card">
            <h3>{assignedTasks.length}</h3>
            <p>Assigned Tasks</p>
          </div>
          <div className="stat-card">
            <h3>{completedTasks.length}</h3>
            <p>Completed Tasks</p>
          </div>
        </div>
      </div>

      <div className="tasks-section">
        <h2>Assigned Tasks</h2>
        {assignedTasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks assigned yet</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {assignedTasks.map(task => (
              <div key={task.id} className="task-card">
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <div className="task-details">
                  <p><strong>Category:</strong> {task.category_name}</p>
                  <p><strong>Student:</strong> {task.student_name}</p>
                  <p><strong>Location:</strong> {task.location || 'Not specified'}</p>
                  <p><strong>Assigned:</strong> {new Date(task.assigned_at).toLocaleDateString()}</p>
                </div>
                <div className="task-description">
                  <p>{task.description}</p>
                </div>
                {task.image_url && (
                  <div className="task-image">
                    <img 
                      src={`http://localhost:5000${task.image_url}`} 
                      alt="Complaint evidence" 
                      onClick={() => window.open(`http://localhost:5000${task.image_url}`, '_blank')}
                    />
                  </div>
                )}
                <div className="task-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={() => {
                      setSelectedTask(task);
                      setShowUpdateForm(true);
                    }}
                  >
                    Update Status
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="tasks-section">
        <h2>Completed Tasks</h2>
        {completedTasks.length === 0 ? (
          <div className="empty-state">
            <p>No completed tasks yet</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {completedTasks.map(task => (
              <div key={task.id} className="task-card completed">
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span className="status-badge resolved">Resolved</span>
                </div>
                <div className="task-details">
                  <p><strong>Completed:</strong> {new Date(task.resolved_at).toLocaleDateString()}</p>
                  <p><strong>Student Feedback:</strong> {task.feedback || 'No feedback yet'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showUpdateForm && selectedTask && (
        <TaskUpdateForm
          task={selectedTask}
          onSubmit={markAsCompleted}
          onCancel={() => {
            setShowUpdateForm(false);
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}

function TaskUpdateForm({ task, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    status: 'in_progress',
    description: '',
    image: null
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(task.id, formData.status, formData.image);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Update Task Status</h2>
        <p><strong>Task:</strong> {task.title}</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="in_progress">In Progress</option>
              <option value="resolved">Completed</option>
            </select>
          </div>

          <div className="form-group">
            <label>Work Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
              placeholder="Describe the work done..."
            />
          </div>

          <div className="form-group">
            <label>Proof of Work (Image)</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
            />
            <small>Upload before/after photos of the work</small>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn-primary">Update Task</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WorkerDashboard;