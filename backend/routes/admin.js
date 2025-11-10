// backend/routes/admin.js
const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// Get all complaints (with filters)
router.get('/complaints', auth, isAdmin, async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    let query = `
      SELECT c.*, cc.name as category_name, u.name as student_name 
      FROM complaints c 
      JOIN complaint_categories cc ON c.category_id = cc.id 
      JOIN users u ON c.student_id = u.id
    `;
    let conditions = [];
    let params = [];

    if (status) {
      conditions.push('c.status = ?');
      params.push(status);
    }
    if (priority) {
      conditions.push('c.priority = ?');
      params.push(priority);
    }
    if (category) {
      conditions.push('c.category_id = ?');
      params.push(category);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY c.created_at DESC';

    const [complaints] = await db.execute(query, params);
    res.json(complaints);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all workers
router.get('/workers', auth, isAdmin, async (req, res) => {
  try {
    const [workers] = await db.execute(
      'SELECT id, name, email, department, phone FROM users WHERE role = "worker"'
    );
    res.json(workers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign complaint to worker
router.post('/assign', auth, isAdmin, async (req, res) => {
  try {
    const { complaint_id, worker_id } = req.body;
    const admin_id = req.user.userId;

    // Check if complaint exists and is pending
    const [complaints] = await db.execute(
      'SELECT * FROM complaints WHERE id = ? AND status = "pending"',
      [complaint_id]
    );

    if (complaints.length === 0) {
      return res.status(404).json({ message: 'Complaint not found or already assigned' });
    }

    // Check if worker exists
    const [workers] = await db.execute(
      'SELECT id FROM users WHERE id = ? AND role = "worker"',
      [worker_id]
    );

    if (workers.length === 0) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    // Create assignment
    await db.execute(
      'INSERT INTO assignments (complaint_id, worker_id, assigned_by) VALUES (?, ?, ?)',
      [complaint_id, worker_id, admin_id]
    );

    // Update complaint status
    await db.execute(
      'UPDATE complaints SET status = "assigned" WHERE id = ?',
      [complaint_id]
    );

    // Create complaint update
    await db.execute(
      'INSERT INTO complaint_updates (complaint_id, updated_by, status, description) VALUES (?, ?, ?, ?)',
      [complaint_id, admin_id, 'assigned', `Complaint assigned to worker ID: ${worker_id}`]
    );

    // Create notification for worker
    await db.execute(
      'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
      [worker_id, 'New Assignment', 'You have been assigned a new complaint', 'info', 'complaint', complaint_id]
    );

    res.json({ message: 'Complaint assigned successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get complaint categories
router.get('/categories', auth, isAdmin, async (req, res) => {
  try {
    const [categories] = await db.execute('SELECT * FROM complaint_categories');
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;