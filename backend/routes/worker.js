// backend/routes/worker.js
const express = require('express');
const multer = require('multer');
const db = require('../config/database');
const auth = require('../middleware/auth');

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

// Get worker's assigned tasks
router.get('/tasks', auth, async (req, res) => {
  try {
    const workerId = req.user.userId;

    const [tasks] = await db.execute(`
      SELECT c.*, cc.name as category_name, u.name as student_name, 
             a.assigned_at, a.deadline, adm.name as assigned_by_name
      FROM complaints c
      JOIN assignments a ON c.id = a.complaint_id
      JOIN complaint_categories cc ON c.category_id = cc.id
      JOIN users u ON c.student_id = u.id
      JOIN users adm ON a.assigned_by = adm.id
      WHERE a.worker_id = ? AND c.status IN ('assigned', 'in_progress')
      ORDER BY 
        CASE c.priority 
          WHEN 'emergency' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          ELSE 4
        END,
        a.assigned_at DESC
    `, [workerId]);

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get worker's completed tasks
router.get('/completed-tasks', auth, async (req, res) => {
  try {
    const workerId = req.user.userId;

    const [tasks] = await db.execute(`
      SELECT c.*, cc.name as category_name, u.name as student_name,
             a.completed_at, wp.feedback, wp.rating
      FROM complaints c
      JOIN assignments a ON c.id = a.complaint_id
      JOIN complaint_categories cc ON c.category_id = cc.id
      JOIN users u ON c.student_id = u.id
      LEFT JOIN worker_performance wp ON c.id = wp.complaint_id
      WHERE a.worker_id = ? AND c.status = 'resolved'
      ORDER BY a.completed_at DESC
    `, [workerId]);

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task status
router.put('/tasks/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const taskId = req.params.id;
    const workerId = req.user.userId;
    const { status, description } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Verify worker is assigned to this task
    const [assignments] = await db.execute(
      'SELECT * FROM assignments WHERE complaint_id = ? AND worker_id = ?',
      [taskId, workerId]
    );

    if (assignments.length === 0) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Update complaint status
    await db.execute(
      'UPDATE complaints SET status = ? WHERE id = ?',
      [status, taskId]
    );

    // Update assignment status
    if (status === 'resolved') {
      await db.execute(
        'UPDATE assignments SET status = "completed", completed_at = NOW() WHERE complaint_id = ? AND worker_id = ?',
        [taskId, workerId]
      );
    } else {
      await db.execute(
        'UPDATE assignments SET status = ? WHERE complaint_id = ? AND worker_id = ?',
        [status, taskId, workerId]
      );
    }

    // Create complaint update
    await db.execute(
      'INSERT INTO complaint_updates (complaint_id, updated_by, status, description, image_url) VALUES (?, ?, ?, ?, ?)',
      [taskId, workerId, status, description, image_url]
    );

    // Create notifications
    const [complaint] = await db.execute(
      'SELECT student_id, title FROM complaints WHERE id = ?',
      [taskId]
    );

    if (complaint.length > 0) {
      const studentId = complaint[0].student_id;
      const complaintTitle = complaint[0].title;

      // Notify student
      await db.execute(
        'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
        [studentId, 'Complaint Update', `Your complaint "${complaintTitle}" status has been updated to ${status}`, 'info', 'complaint', taskId]
      );

      // Notify admins
      const [admins] = await db.execute('SELECT id FROM users WHERE role = "admin"');
      for (const admin of admins) {
        await db.execute(
          'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
          [admin.id, 'Worker Update', `Worker updated complaint #${taskId} to status: ${status}`, 'info', 'complaint', taskId]
        );
      }
    }

    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;