const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/:id/registrations', (req, res) => {
  const userId = req.params.id;
  const rows = db.prepare(`
    SELECT r.id as reg_id, r.registration_date, r.status, e.*,
      (SELECT COUNT(*) FROM registrations rr WHERE rr.event_id = e.id AND rr.status='registered') as registration_count
    FROM registrations r
    JOIN events e ON e.id = r.event_id
    WHERE r.user_id = ?
    ORDER BY r.registration_date DESC
  `).all(userId);

  res.json(rows || []);
});

module.exports = router;
