const fs   = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'data.json');

// ─── Default DB structure ──────────────────────────────────────────────────────
const defaultData = {
  users: [
    {
      id: 1,
      name: 'Admin',
      email: 'admin@techfest.edu',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      dept: 'Administration',
      created_at: new Date().toISOString(),
    },
  ],
  events: [
    {
      id: 1,
      name: 'TechFest 2026 — Code & Create',
      department: 'Department of Computer Science & Engineering',
      date: 'Saturday, 26 April 2026 · 10:00 AM – 6:00 PM',
      venue: 'Auditorium Hall A, Main Campus, Block C',
      price: 199,
      total_tickets: 100,
      available_tickets: 100,
    },
  ],
  bookings: [],
  nextUserId: 2,
  nextBookingId: 1,
  nextEventId: 2,
};

// ─── Load / init ──────────────────────────────────────────────────────────────
const load = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const save = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

// ─── Exposed DB helpers ───────────────────────────────────────────────────────
const db = {
  load,
  save,

  // Users
  findUserByEmail: (email) => load().users.find(u => u.email === email),
  findUserById:    (id)    => load().users.find(u => u.id === id),

  createUser({ name, email, password, role = 'student', dept }) {
    const data = load();
    const user = { id: data.nextUserId++, name, email, password, role, dept, created_at: new Date().toISOString() };
    data.users.push(user);
    save(data);
    return user;
  },

  // Events
  getEvents:   ()   => load().events,
  getEventById:(id) => load().events.find(e => e.id === id),

  createEvent({ name, department, date, venue, price, total_tickets }) {
    const data = load();
    if (!data.nextEventId) data.nextEventId = data.events.length + 1;
    const event = {
      id: data.nextEventId++,
      name, department, date, venue,
      price: parseFloat(price),
      total_tickets: parseInt(total_tickets),
      available_tickets: parseInt(total_tickets),
    };
    data.events.push(event);
    save(data);
    return event;
  },

  updateEvent(id, fields) {
    const data = load();
    const idx  = data.events.findIndex(e => e.id === id);
    if (idx === -1) return null;
    data.events[idx] = { ...data.events[idx], ...fields };
    save(data);
    return data.events[idx];
  },

  deleteEvent(id) {
    const data = load();
    const idx  = data.events.findIndex(e => e.id === id);
    if (idx === -1) return null;
    const [removed] = data.events.splice(idx, 1);
    // also remove all bookings for this event
    data.bookings = data.bookings.filter(b => b.event_id !== id);
    save(data);
    return removed;
  },

  decrementTickets(eventId, count) {
    const data = load();
    const ev   = data.events.find(e => e.id === eventId);
    if (!ev) return false;
    ev.available_tickets -= count;
    save(data);
    return true;
  },

  incrementTickets(eventId, count) {
    const data = load();
    const ev   = data.events.find(e => e.id === eventId);
    if (!ev) return false;
    ev.available_tickets += count;
    save(data);
    return true;
  },

  // Bookings
  createBooking({ user_id, event_id, tickets, total_amount, booking_ref }) {
    const data = load();
    const booking = {
      id: data.nextBookingId++,
      user_id, event_id, tickets, total_amount,
      booking_ref, status: 'confirmed',
      booked_at: new Date().toISOString(),
    };
    data.bookings.push(booking);
    save(data);
    return booking;
  },

  getBookingsByUser(userId) {
    const data = load();
    return data.bookings
      .filter(b => b.user_id === userId)
      .map(b => {
        const ev = data.events.find(e => e.id === b.event_id) || {};
        return { ...b, event_name: ev.name, date: ev.date, venue: ev.venue, price: ev.price };
      })
      .sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at));
  },

  getAllBookings() {
    const data = load();
    return data.bookings
      .map(b => {
        const u  = data.users.find(u => u.id === b.user_id)   || {};
        const ev = data.events.find(e => e.id === b.event_id) || {};
        return {
          ...b,
          user_name: u.name, user_email: u.email, user_dept: u.dept,
          event_name: ev.name, date: ev.date, venue: ev.venue,
        };
      })
      .sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at));
  },

  getBookingById(id) {
    return load().bookings.find(b => b.id === id);
  },

  deleteBooking(id) {
    const data = load();
    const idx  = data.bookings.findIndex(b => b.id === id);
    if (idx === -1) return null;
    const [removed] = data.bookings.splice(idx, 1);
    save(data);
    return removed;
  },

  getStats() {
    const data = load();
    const students = data.users.filter(u => u.role === 'student');
    const confirmed = data.bookings.filter(b => b.status === 'confirmed');
    const revenue = confirmed.reduce((s, b) => s + b.total_amount, 0);
    const event = data.events[0] || {};
    return {
      totalBookings: confirmed.length,
      totalRevenue:  revenue,
      totalStudents: students.length,
      availableTickets: event.available_tickets || 0,
      totalTickets: event.total_tickets || 0,
    };
  },
};

module.exports = db;
