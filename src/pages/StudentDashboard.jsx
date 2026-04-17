import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import EventDetails from '../components/EventDetails';
import BookingForm   from '../components/BookingForm';
import BookingSummary from '../components/BookingSummary';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent]           = useState(null);
  const [booking, setBooking]       = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [activeTab, setActiveTab]   = useState('book');   // 'book' | 'history'
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [events, bookings] = await Promise.all([api.getEvents(), api.getMyBookings()]);
      setEvent(events[0]);
      setMyBookings(bookings);
    } catch (err) {
      setError('Failed to load data. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async ({ tickets }) => {
    try {
      const res = await api.createBooking({ eventId: 1, tickets });
      setBooking(res);
      await loadData(); // refresh tickets count
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const handleReset = () => {
    setBooking(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Loading event data…</p>
    </div>
  );

  if (error) return (
    <div className="error-screen">
      <div style={{ fontSize: '3rem' }}>⚠️</div>
      <h2>Connection Error</h2>
      <p>{error}</p>
      <button className="btn btn-primary" style={{ maxWidth: 200, marginTop: 16 }} onClick={loadData}>Retry</button>
    </div>
  );

  return (
    <div className="app-wrapper">
      {/* ── Top Nav ── */}
      <nav className="top-nav">
        <div className="nav-brand">🎓 TechFest 2026</div>
        <div className="nav-right">
          <span className="nav-user">👤 {user?.name}</span>
          <span className="nav-badge student">Student</span>
          <button id="logout-btn" className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {/* ── Page Tabs ── */}
      <div className="page-tabs">
        <button id="tab-book"    className={`page-tab ${activeTab==='book'   ?'active':''}`} onClick={() => { setActiveTab('book'); setBooking(null); }}>🎟 Book Ticket</button>
        <button id="tab-history" className={`page-tab ${activeTab==='history'?'active':''}`} onClick={() => setActiveTab('history')}>📋 My Bookings</button>
      </div>

      {/* ── Content ── */}
      {activeTab === 'book' && (
        <>
          {booking ? (
            <BookingSummary booking={{
              name:       user.name,
              email:      user.email,
              department: user.dept,
              tickets:    booking.tickets,
              total:      booking.total_amount,
            }} event={event} bookingRef={booking.booking_ref} onReset={handleReset} />
          ) : (
            <div className="main-grid">
              {event && <EventDetails event={{
                name:       event.name,
                department: event.department,
                date:       event.date,
                venue:      event.venue,
                price:      event.price,
              }} availableTickets={event.available_tickets} />}
              {event && (
                <BookingForm
                  availableTickets={event.available_tickets}
                  ticketPrice={event.price}
                  onBook={handleBook}
                />
              )}
            </div>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <div className="card" style={{ animationDelay: '0.1s' }}>
          <div className="card-title">My Booking History</div>
          {myBookings.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎟️</div>
              <p>No bookings yet. Go book your ticket!</p>
              <button className="btn btn-primary" style={{ maxWidth: 200, marginTop: 14 }}
                onClick={() => setActiveTab('book')}>Book Now</button>
            </div>
          ) : (
            <div className="bookings-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref #</th>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Tickets</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Booked On</th>
                  </tr>
                </thead>
                <tbody>
                  {myBookings.map(b => (
                    <tr key={b.id}>
                      <td><code className="ref-code">{b.booking_ref}</code></td>
                      <td>{b.event_name}</td>
                      <td style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{b.date}</td>
                      <td><span className="badge-pill">{b.tickets}</span></td>
                      <td style={{ color: '#10b981', fontWeight: 700 }}>₹ {b.total_amount}</td>
                      <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                      <td style={{ fontSize: '0.82rem', color: '#64748b' }}>
                        {new Date(b.booked_at).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
