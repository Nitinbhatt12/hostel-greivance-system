// backend/routes/voiceComplaints.js
const express = require('express');
const multer = require('multer');
const db = require('../config/database');
const auth = require('../middleware/auth');
const EmergencyDetector = require('../utils/emergencyDetector');

const router = express.Router();

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/voice-notes/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB for audio
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed!'), false);
    }
  }
});

// Submit voice complaint
router.post('/', auth, upload.single('voiceNote'), async (req, res) => {
  try {
    const { title, category_id, priority, location, transcript } = req.body;
    const student_id = req.user.userId;
    const voice_note_url = req.file ? `/uploads/voice-notes/${req.file.filename}` : null;

    // Emergency detection from transcript
    const emergencyCheck = EmergencyDetector.detectEmergency(transcript + ' ' + title);
    const finalPriority = emergencyCheck.isEmergency ? 'emergency' : priority;

    const [result] = await db.execute(
      'INSERT INTO complaints (student_id, category_id, title, description, priority, location, voice_note_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [student_id, category_id, title, transcript, finalPriority, location, voice_note_url]
    );

    // Trigger emergency alerts if needed
    if (emergencyCheck.isEmergency) {
      await EmergencyDetector.triggerEmergencyAlerts(result.insertId, title, 'Voice complaint emergency');
    }

    // Create notification for admins
    const [admins] = await db.execute('SELECT id FROM users WHERE role = "admin"');
    for (const admin of admins) {
      await db.execute(
        'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
        [admin.id, 'New Voice Complaint', `New voice complaint: ${title}`, 'info', 'complaint', result.insertId]
      );
    }

    res.status(201).json({ 
      message: 'Voice complaint submitted successfully',
      complaintId: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Emergency voice alert (without full complaint)
router.post('/emergency-alert', auth, async (req, res) => {
  try {
    const { location, emergency_type } = req.body;
    const student_id = req.user.userId;

    // Create emergency complaint
    const [result] = await db.execute(
      'INSERT INTO complaints (student_id, category_id, title, description, priority, location) VALUES (?, ?, ?, ?, ?, ?)',
      [student_id, 8, 'EMERGENCY ALERT', `Emergency alert triggered: ${emergency_type}`, 'emergency', location]
    );

    // Trigger emergency alerts
    await EmergencyDetector.triggerEmergencyAlerts(result.insertId, 'EMERGENCY ALERT', emergency_type);

    res.json({ 
      message: 'Emergency alert sent successfully',
      complaintId: result.insertId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;