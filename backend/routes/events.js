const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const db      = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'techfest_super_secret_2026';

const authenticate = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Admin access required' });
  next();
};

// ─── GET /api/events — public ─────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.json(db.getEvents());
});

// ─── POST /api/events — admin: create event ───────────────────────────────────
router.post('/', authenticate, adminOnly, (req, res) => {
  const { name, department, date, venue, price, total_tickets } = req.body;
  if (!name || !department || !date || !venue || !price || !total_tickets)
    return res.status(400).json({ error: 'All fields are required.' });
  if (parseFloat(price) <= 0)
    return res.status(400).json({ error: 'Price must be positive.' });
  if (parseInt(total_tickets) < 1)
    return res.status(400).json({ error: 'Total tickets must be at least 1.' });

  const event = db.createEvent({ name, department, date, venue, price, total_tickets });
  res.status(201).json({ message: 'Event created successfully.', event });
});

// ─── PUT /api/events/:id — admin: update event ────────────────────────────────
router.put('/:id', authenticate, adminOnly, (req, res) => {
  const id    = parseInt(req.params.id);
  const event = db.getEventById(id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  const { name, department, date, venue, price, total_tickets } = req.body;
  if (!name || !department || !date || !venue || !price || !total_tickets)
    return res.status(400).json({ error: 'All fields are required.' });

  const booked       = event.total_tickets - event.available_tickets;
  const newTotal     = parseInt(total_tickets);
  const newAvailable = newTotal - booked;

  if (newAvailable < 0)
    return res.status(400).json({ error: `Cannot reduce below already booked count (${booked}).` });

  db.updateEvent(id, {
    name, department, date, venue,
    price: parseFloat(price),
    total_tickets: newTotal,
    available_tickets: newAvailable,
  });
  res.json({ message: 'Event updated successfully.' });
});

// ─── DELETE /api/events/:id — admin: delete event ────────────────────────────
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  const id    = parseInt(req.params.id);
  const event = db.getEventById(id);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  db.deleteEvent(id);
  res.json({ message: 'Event deleted successfully.' });
});

module.exports = router;
