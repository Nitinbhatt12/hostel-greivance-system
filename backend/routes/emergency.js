// backend/routes/emergency.js
const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');
const EmergencyDetector = require('../utils/emergencyDetector');

const router = express.Router();

// Trigger emergency alert manually
router.post('/alert', auth, async (req, res) => {
  try {
    const { complaint_id, emergency_type } = req.body;

    const [complaints] = await db.execute(
      'SELECT title FROM complaints WHERE id = ?',
      [complaint_id]
    );

    if (complaints.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const complaintTitle = complaints[0].title;
    
    // Trigger emergency alerts
    await EmergencyDetector.triggerEmergencyAlerts(complaint_id, complaintTitle, emergency_type);

    // Update complaint priority to emergency
    await db.execute(
      'UPDATE complaints SET priority = "emergency" WHERE id = ?',
      [complaint_id]
    );

    res.json({ message: 'Emergency alert triggered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get emergency complaints
router.get('/complaints', auth, async (req, res) => {
  try {
    const [complaints] = await db.execute(`
      SELECT c.*, u.name as student_name, u.hostel_block, u.room_number
      FROM complaints c
      JOIN users u ON c.student_id = u.id
      WHERE c.priority = 'emergency'
      ORDER BY c.created_at DESC
    `);

    res.json(complaints);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;