// frontend/src/components/EnhancedComplaintForm.js (clean version)
import React, { useState } from 'react';

function EnhancedComplaintForm({ categories, onSubmit, onCancel, emergencyMode = false }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    priority: emergencyMode ? 'emergency' : 'medium',
    location: '',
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
    
    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null) {
        submitData.append(key, formData[key]);
      }
    });

    onSubmit(submitData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{emergencyMode ? '🚨 Emergency Complaint' : 'File New Complaint'}</h2>
        
        {emergencyMode && (
          <div className="emergency-banner">
            <p><strong>Emergency Mode:</strong> Your complaint will be prioritized and immediately alerted to authorities.</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder={emergencyMode ? "Brief emergency description..." : "Brief description of the issue..."}
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
              placeholder={emergencyMode ? "Describe the emergency in detail..." : "Describe the issue in detail..."}
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              disabled={emergencyMode}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Room A-101, Common Area, Floor 2"
            />
          </div>

          <div className="form-group">
            <label>Image (Optional)</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel}>Cancel</button>
            <button 
              type="submit" 
              className={emergencyMode ? 'btn-emergency' : 'btn-primary'}
            >
              {emergencyMode ? '🚨 Submit Emergency Complaint' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EnhancedComplaintForm;