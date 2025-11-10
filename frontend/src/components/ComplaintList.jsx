// frontend/src/components/ComplaintList.js
import React from 'react';

function ComplaintList({ complaints }) {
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
    <div className="complaints-list">
      <h2>Your Complaints</h2>
      
      {complaints.length === 0 ? (
        <div className="empty-state">
          <p>No complaints filed yet</p>
        </div>
      ) : (
        <div className="complaints-grid">
          {complaints.map(complaint => (
            <div key={complaint.id} className="complaint-card">
              <div className="complaint-header">
                <h3>{complaint.title}</h3>
                <div className="complaint-meta">
                  <span className={getPriorityBadge(complaint.priority)}>
                    {complaint.priority}
                  </span>
                  <span className={getStatusBadge(complaint.status)}>
                    {complaint.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="complaint-body">
                <p className="complaint-description">{complaint.description}</p>
                <div className="complaint-details">
                  <p><strong>Category:</strong> {complaint.category_name}</p>
                  <p><strong>Filed:</strong> {new Date(complaint.created_at).toLocaleDateString()}</p>
                  {complaint.location && (
                    <p><strong>Location:</strong> {complaint.location}</p>
                  )}
                </div>
              </div>

              {complaint.image_url && (
                <div className="complaint-image">
                  <img 
                    src={`http://localhost:5000${complaint.image_url}`} 
                    alt="Complaint evidence"
                    onClick={() => window.open(`http://localhost:5000${complaint.image_url}`, '_blank')}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ComplaintList;