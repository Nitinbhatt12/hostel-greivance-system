const express = require('express');
const multer = require('multer');
const db = require('../config/database');
const auth = require('../middleware/auth');
const EmergencyDetector = require('../utils/emergencyDetector');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Get all complaints for student
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const role = req.user.role;

    let query = `
      SELECT c.*, cc.name as category_name, u.name as student_name 
      FROM complaints c 
      JOIN complaint_categories cc ON c.category_id = cc.id 
      JOIN users u ON c.student_id = u.id
    `;
    
    let params = [];

    if (role === 'student') {
      query += ' WHERE c.student_id = ?';
      params = [userId];
    }

    query += ' ORDER BY c.created_at DESC';

    const [complaints] = await db.execute(query, params);
    res.json(complaints);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new complaint
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category_id, priority, location } = req.body;
    const student_id = req.user.userId;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Emergency detection
    const emergencyCheck = EmergencyDetector.detectEmergency(description + ' ' + title);
    const finalPriority = emergencyCheck.isEmergency ? 'emergency' : priority;

    const [result] = await db.execute(
      'INSERT INTO complaints (student_id, category_id, title, description, priority, location, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [student_id, category_id, title, description, finalPriority, location, image_url]
    );

    // Trigger emergency alerts if needed
    if (emergencyCheck.isEmergency) {
      await EmergencyDetector.triggerEmergencyAlerts(result.insertId, title, 'Auto-detected emergency');
    }

    // Create notification for admins
    const [admins] = await db.execute('SELECT id FROM users WHERE role = "admin"');
    for (const admin of admins) {
      await db.execute(
        'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
        [admin.id, 'New Complaint', `New complaint: ${title}`, 'info', 'complaint', result.insertId]
      );
    }

    res.status(201).json({ 
      message: 'Complaint submitted successfully',
      complaintId: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get complaint by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const complaintId = req.params.id;

    const [complaints] = await db.execute(`
      SELECT c.*, cc.name as category_name, u.name as student_name, u.hostel_block, u.room_number
      FROM complaints c 
      JOIN complaint_categories cc ON c.category_id = cc.id 
      JOIN users u ON c.student_id = u.id
      WHERE c.id = ?
    `, [complaintId]);

    if (complaints.length === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Get updates for this complaint
    const [updates] = await db.execute(`
      SELECT cu.*, u.name as updated_by_name, u.role as updated_by_role
      FROM complaint_updates cu
      JOIN users u ON cu.updated_by = u.id
      WHERE cu.complaint_id = ?
      ORDER BY cu.created_at ASC
    `, [complaintId]);

    const complaint = complaints[0];
    complaint.updates = updates;

    res.json(complaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;