const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const db      = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'techfest_super_secret_2026';

// ─── Middleware ───────────────────────────────────────────────────────────────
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

// ─── POST /api/bookings ───────────────────────────────────────────────────────
router.post('/', authenticate, (req, res) => {
  const { eventId = 1, tickets } = req.body;
  const numTickets = parseInt(tickets);

  if (!numTickets || numTickets < 1)
    return res.status(400).json({ error: 'Invalid number of tickets.' });

  const event = db.getEventById(eventId);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  if (numTickets > event.available_tickets)
    return res.status(400).json({ error: `Only ${event.available_tickets} ticket(s) available.` });

  const total = numTickets * event.price;
  const ref   = 'TKT-' + Date.now().toString().slice(-8);

  db.decrementTickets(eventId, numTickets);
  const booking = db.createBooking({
    user_id: req.user.id, event_id: eventId,
    tickets: numTickets, total_amount: total, booking_ref: ref,
  });

  res.json({
    message: 'Booking confirmed!',
    booking_ref: ref,
    tickets: numTickets,
    total_amount: total,
    event_name: event.name,
  });
});

// ─── GET /api/bookings/my ─────────────────────────────────────────────────────
router.get('/my', authenticate, (req, res) => {
  res.json(db.getBookingsByUser(req.user.id));
});

// ─── GET /api/bookings/stats ──────────────────────────────────────────────────
router.get('/stats', authenticate, adminOnly, (req, res) => {
  res.json(db.getStats());
});

// ─── GET /api/bookings/all ────────────────────────────────────────────────────
router.get('/all', authenticate, adminOnly, (req, res) => {
  res.json(db.getAllBookings());
});

// ─── DELETE /api/bookings/:id ─────────────────────────────────────────────────
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  const id      = parseInt(req.params.id);
  const booking = db.getBookingById(id);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  db.deleteBooking(id);
  db.incrementTickets(booking.event_id, booking.tickets);
  res.json({ message: 'Booking cancelled successfully.' });
});

module.exports = router;
