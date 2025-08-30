const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');
const { body, param, validationResult } = require('express-validator');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Missing token' });
  try {
    const token = auth.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Create event
router.post('/',
  authMiddleware,
  body('title').isLength({ min: 3 }),
  body('date_time').isISO8601(),
  body('max_capacity').isInt({ min: 1 }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { title, description, date_time, location, max_capacity } = req.body;
    const stmt = db.prepare(`
      INSERT INTO events (title, description, date_time, location, max_capacity, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(title, description || '', date_time, location || '', max_capacity, req.user.id);
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid);
    res.json(event);
  }
);

// Get upcoming events
router.get('/', (req, res) => {
  const now = new Date().toISOString();
  const rows = db.prepare(`
    SELECT e.*, 
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status='registered') as registration_count
    FROM events e
    WHERE date_time >= ?
    ORDER BY date_time ASC
  `).all(now);
  res.json(rows);
});

// Get event by id
router.get('/:id',
  param('id').isInt(),
  (req, res) => {
    const id = req.params.id;
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const count = db.prepare('SELECT COUNT(*) as c FROM registrations WHERE event_id = ? AND status=\'registered\'').get(id).c;
    res.json({ ...event, registration_count: count });
  }
);

// Update event (only creator)
router.put('/:id',
  authMiddleware,
  param('id').isInt(),
  body('title').optional().isLength({ min: 3 }),
  body('date_time').optional().isISO8601(),
  body('max_capacity').optional().isInt({ min: 1 }),
  (req, res) => {
    const id = req.params.id;
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.created_by !== req.user.id) return res.status(403).json({ message: 'Only creator can modify' });

    const { title, description, date_time, location, max_capacity } = req.body;
    const stmt = db.prepare(`
      UPDATE events SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        date_time = COALESCE(?, date_time),
        location = COALESCE(?, location),
        max_capacity = COALESCE(?, max_capacity)
      WHERE id = ?
    `);
    stmt.run(title, description, date_time, location, max_capacity, id);
    const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    res.json(updated);
  }
);

// Delete event (only creator)
router.delete('/:id', authMiddleware, (req, res) => {
  const id = req.params.id;
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.created_by !== req.user.id) return res.status(403).json({ message: 'Only creator can delete' });

  db.prepare('DELETE FROM events WHERE id = ?').run(id);
  res.json({ message: 'Deleted' });
});

// Register for event
router.post('/:id/register', authMiddleware, (req, res) => {
  const eventId = Number(req.params.id);
  const userId = req.user.id;

  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  
  if (event.created_by === userId) {
    return res.status(400).json({ message: 'You cannot register for your own event' });
  }

  // Check capacity
  const regCount = db.prepare(
    'SELECT COUNT(*) as c FROM registrations WHERE event_id = ? AND status=\'registered\''
  ).get(eventId).c;
  if (regCount >= event.max_capacity) {
    return res.status(400).json({ message: 'Event is full' });
  }

  const existing = db.prepare('SELECT * FROM registrations WHERE user_id = ? AND event_id = ?').get(userId, eventId);
  if (existing) {
    if (existing.status === 'registered') {
      return res.status(409).json({ message: 'Already registered' });
    }
    db.prepare('UPDATE registrations SET status=\'registered\', registration_date=datetime("now") WHERE id=?')
      .run(existing.id);
    return res.json({ message: 'Registered' });
  }

  try {
    db.prepare('INSERT INTO registrations (user_id, event_id) VALUES (?, ?)').run(userId, eventId);
    res.json({ message: 'Registered' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Cancel registration
router.delete('/:id/register', authMiddleware, (req, res) => {
  const eventId = Number(req.params.id);
  const userId = req.user.id;
  const reg = db.prepare('SELECT * FROM registrations WHERE user_id = ? AND event_id = ?').get(userId, eventId);
  if (!reg) return res.status(404).json({ message: 'No registration found' });

  db.prepare('DELETE FROM registrations WHERE id = ?').run(reg.id);
  res.json({ message: 'Cancelled' });
});

module.exports = router;
