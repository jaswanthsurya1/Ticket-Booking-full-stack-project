import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const BLANK_EVENT = { name: '', department: '', date: '', venue: '', price: '', total_tickets: '' };

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab]     = useState('overview');
  const [stats, setStats]             = useState(null);
  const [bookings, setBookings]       = useState([]);
  const [events, setEvents]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [toast, setToast]             = useState('');

  // Event form state
  const [showForm, setShowForm]       = useState(false);   // add or edit modal
  const [editingEvent, setEditingEvent] = useState(null);  // null = adding new
  const [eventForm, setEventForm]     = useState(BLANK_EVENT);
  const [formErrors, setFormErrors]   = useState({});
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => { loadAll(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, b, evs] = await Promise.all([api.getStats(), api.getAllBookings(), api.getEvents()]);
      setStats(s); setBookings(b); setEvents(evs);
    } catch {
      setError('Failed to load. Is the backend running?');
    } finally { setLoading(false); }
  };

  // ── Bookings ──────────────────────────────────────────────────────────────────
  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Cancel this booking and restore the ticket(s)?')) return;
    try {
      await api.deleteBooking(id);
      showToast('✅ Booking cancelled.');
      loadAll();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  // ── Event form validation ─────────────────────────────────────────────────────
  const validateForm = () => {
    const e = {};
    if (!eventForm.name.trim())         e.name         = 'Event name is required.';
    if (!eventForm.department.trim())   e.department   = 'Department is required.';
    if (!eventForm.date.trim())         e.date         = 'Date & time is required.';
    if (!eventForm.venue.trim())        e.venue        = 'Venue is required.';
    if (!eventForm.price)               e.price        = 'Price is required.';
    else if (parseFloat(eventForm.price) <= 0) e.price = 'Price must be positive.';
    if (!eventForm.total_tickets)       e.total_tickets = 'Total tickets is required.';
    else if (parseInt(eventForm.total_tickets) < 1) e.total_tickets = 'Must be at least 1.';
    return e;
  };

  const openAddForm = () => {
    setEditingEvent(null);
    setEventForm(BLANK_EVENT);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (ev) => {
    setEditingEvent(ev);
    setEventForm({
      name:          ev.name,
      department:    ev.department,
      date:          ev.date,
      venue:         ev.venue,
      price:         String(ev.price),
      total_tickets: String(ev.total_tickets),
    });
    setFormErrors({});
    setShowForm(true);
  };

  const handleFormChange = (field, value) => {
    setEventForm(p => ({ ...p, [field]: value }));
    if (formErrors[field]) setFormErrors(p => ({ ...p, [field]: '' }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setFormLoading(true);
    try {
      if (editingEvent) {
        await api.updateEvent(editingEvent.id, eventForm);
        showToast('✅ Event updated successfully.');
      } else {
        await api.createEvent(eventForm);
        showToast('✅ New event created successfully.');
      }
      setShowForm(false);
      loadAll();
    } catch (err) { showToast('❌ ' + err.message); }
    finally { setFormLoading(false); }
  };

  // ── Delete event ──────────────────────────────────────────────────────────────
  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.name}"? All associated bookings will also be removed.`)) return;
    try {
      await api.deleteEvent(ev.id);
      showToast('✅ Event deleted.');
      loadAll();
    } catch (err) { showToast('❌ ' + err.message); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) return (
    <div className="loading-screen"><div className="spinner" /><p>Loading admin panel…</p></div>
  );
  if (error) return (
    <div className="error-screen">
      <div style={{ fontSize: '3rem' }}>⚠️</div>
      <h2>Connection Error</h2><p>{error}</p>
      <button className="btn btn-primary" style={{ maxWidth: 200, marginTop: 16 }} onClick={loadAll}>Retry</button>
    </div>
  );

  const sold = (stats?.totalTickets || 0) - (stats?.availableTickets || 0);
  const pct  = stats?.totalTickets ? Math.round((sold / stats.totalTickets) * 100) : 0;

  return (
    <div className="app-wrapper">
      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Modal overlay */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingEvent ? '✏️ Edit Event' : '➕ Add New Event'}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>

            <form onSubmit={handleFormSubmit} noValidate>
              {[
                { label: 'Event Name',        key: 'name',          type: 'text',   ph: 'e.g. TechFest 2026' },
                { label: 'Department',        key: 'department',    type: 'text',   ph: 'e.g. Dept. of Computer Science' },
                { label: 'Date & Time',       key: 'date',          type: 'text',   ph: 'e.g. Saturday, 26 April 2026 · 10:00 AM' },
                { label: 'Venue',             key: 'venue',         type: 'text',   ph: 'e.g. Auditorium Hall A' },
                { label: 'Ticket Price (₹)',  key: 'price',         type: 'number', ph: 'e.g. 199' },
                { label: 'Total Tickets',     key: 'total_tickets', type: 'number', ph: 'e.g. 100' },
              ].map(({ label, key, type, ph }) => (
                <div className="form-group" key={key}>
                  <label className="form-label" htmlFor={`ef-${key}`}>{label} <span>*</span></label>
                  <input
                    id={`ef-${key}`} type={type}
                    className={`form-input ${formErrors[key] ? 'error-input' : ''}`}
                    placeholder={ph} value={eventForm[key]}
                    min={type === 'number' ? 1 : undefined}
                    onChange={e => handleFormChange(key, e.target.value)}
                  />
                  {formErrors[key] && <p className="error-msg">⚠ {formErrors[key]}</p>}
                </div>
              ))}

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  id={editingEvent ? 'save-event-btn' : 'create-event-btn'}
                  type="submit" className="btn btn-primary" disabled={formLoading}
                  style={{ flex: 1 }}
                >
                  {formLoading ? '⏳ Saving…' : editingEvent ? '💾 Save Changes' : '🚀 Create Event'}
                </button>
                <button type="button" className="btn btn-secondary"
                  style={{ flex: 1, marginTop: 0 }} onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="top-nav">
        <div className="nav-brand">⚙️ Admin Portal</div>
        <div className="nav-right">
          <span className="nav-user">👤 {user?.name}</span>
          <span className="nav-badge admin">Admin</span>
          <button id="admin-logout" className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      {/* Tabs */}
      <div className="page-tabs">
        <button id="tab-overview"  className={`page-tab ${activeTab==='overview' ?'active':''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
        <button id="tab-bookings"  className={`page-tab ${activeTab==='bookings' ?'active':''}`} onClick={() => setActiveTab('bookings')}>🎟 All Bookings</button>
        <button id="tab-events"    className={`page-tab ${activeTab==='events'   ?'active':''}`} onClick={() => setActiveTab('events')}>🎭 Manage Events</button>
      </div>

      {/* ── OVERVIEW ─────────────────────────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div style={{ animation: 'fadeUp 0.4s ease both' }}>
          <div className="stats-grid">
            {[
              { icon: '🎟️', val: stats?.totalBookings,                                    label: 'Total Bookings' },
              { icon: '💰', val: `₹ ${(stats?.totalRevenue||0).toLocaleString('en-IN')}`, label: 'Total Revenue' },
              { icon: '👥', val: stats?.totalStudents,                                    label: 'Registered Students' },
              { icon: '✅', val: stats?.availableTickets,                                 label: 'Tickets Remaining' },
            ].map((s, i) => (
              <div className="stat-card" key={i} style={{ animationDelay: `${i*0.08}s` }}>
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-val">{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginTop: 24 }}>
            <div className="card-title">Ticket Sales Progress</div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, fontSize:'0.9rem', color:'#94a3b8' }}>
              <span>{sold} sold</span><span>{stats?.totalTickets} total</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width:`${pct}%` }} /></div>
            <p style={{ textAlign:'center', marginTop:12, fontSize:'1.3rem', fontWeight:800, color:'#a5b4fc' }}>{pct}% sold</p>

            <div className="card-title" style={{ marginTop:28 }}>Recent Bookings</div>
            <div className="bookings-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Student</th><th>Ref #</th><th>Event</th><th>Tickets</th><th>Amount</th><th>Date</th></tr></thead>
                <tbody>
                  {bookings.slice(0,5).map(b => (
                    <tr key={b.id}>
                      <td><div style={{ fontWeight:600 }}>{b.user_name}</div><div style={{ fontSize:'0.78rem', color:'#64748b' }}>{b.user_email}</div></td>
                      <td><code className="ref-code">{b.booking_ref}</code></td>
                      <td style={{ fontSize:'0.85rem' }}>{b.event_name}</td>
                      <td><span className="badge-pill">{b.tickets}</span></td>
                      <td style={{ color:'#10b981', fontWeight:700 }}>₹ {b.total_amount}</td>
                      <td style={{ fontSize:'0.82rem', color:'#64748b' }}>{new Date(b.booked_at).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  {bookings.length === 0 && <tr><td colSpan={6} style={{ textAlign:'center', color:'#64748b', padding:32 }}>No bookings yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── ALL BOOKINGS ─────────────────────────────────────────────────────── */}
      {activeTab === 'bookings' && (
        <div className="card" style={{ animation:'fadeUp 0.4s ease both' }}>
          <div className="card-title">All Bookings ({bookings.length})</div>
          {bookings.length === 0
            ? <div className="empty-state"><div style={{ fontSize:'3rem' }}>📭</div><p>No bookings found yet.</p></div>
            : (
              <div className="bookings-table-wrapper">
                <table className="data-table">
                  <thead><tr>
                    <th>Student</th><th>Dept.</th><th>Event</th><th>Ref #</th>
                    <th>Tickets</th><th>Amount</th><th>Status</th><th>Booked On</th><th>Action</th>
                  </tr></thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td><div style={{ fontWeight:600 }}>{b.user_name}</div><div style={{ fontSize:'0.78rem', color:'#64748b' }}>{b.user_email}</div></td>
                        <td style={{ fontSize:'0.82rem', color:'#94a3b8', maxWidth:140 }}>{b.user_dept}</td>
                        <td style={{ fontSize:'0.85rem' }}>{b.event_name}</td>
                        <td><code className="ref-code">{b.booking_ref}</code></td>
                        <td><span className="badge-pill">{b.tickets}</span></td>
                        <td style={{ color:'#10b981', fontWeight:700 }}>₹ {b.total_amount}</td>
                        <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                        <td style={{ fontSize:'0.82rem', color:'#64748b' }}>{new Date(b.booked_at).toLocaleString('en-IN')}</td>
                        <td><button id={`del-bk-${b.id}`} className="btn-delete" onClick={() => handleDeleteBooking(b.id)}>🗑 Cancel</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      )}

      {/* ── MANAGE EVENTS ────────────────────────────────────────────────────── */}
      {activeTab === 'events' && (
        <div style={{ animation:'fadeUp 0.4s ease both' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h2 style={{ fontSize:'1.1rem', fontWeight:700, color:'#f1f5f9' }}>
              🎭 Events ({events.length})
            </h2>
            <button id="add-event-btn" className="btn btn-primary"
              style={{ width:'auto', padding:'10px 22px' }} onClick={openAddForm}>
              ➕ Add New Event
            </button>
          </div>

          {events.length === 0
            ? (
              <div className="card">
                <div className="empty-state">
                  <div style={{ fontSize:'3rem' }}>🎭</div>
                  <p>No events yet.</p>
                  <button className="btn btn-primary" style={{ maxWidth:200, marginTop:14 }} onClick={openAddForm}>
                    ➕ Create First Event
                  </button>
                </div>
              </div>
            )
            : (
              <div className="events-grid">
                {events.map(ev => {
                  const booked = ev.total_tickets - ev.available_tickets;
                  const pct    = ev.total_tickets ? Math.round((booked / ev.total_tickets) * 100) : 0;
                  return (
                    <div key={ev.id} className="event-mgmt-card">
                      <div className="event-mgmt-header">
                        <div>
                          <div className="event-mgmt-name">{ev.name}</div>
                          <div className="event-mgmt-dept">{ev.department}</div>
                        </div>
                        <div style={{ display:'flex', gap:8 }}>
                          <button id={`edit-ev-${ev.id}`} className="btn-icon-edit"
                            onClick={() => openEditForm(ev)} title="Edit Event">✏️</button>
                          <button id={`del-ev-${ev.id}`} className="btn-icon-delete"
                            onClick={() => handleDeleteEvent(ev)} title="Delete Event">🗑</button>
                        </div>
                      </div>

                      <div className="event-mgmt-meta">
                        <span>📅 {ev.date}</span>
                        <span>📍 {ev.venue}</span>
                      </div>

                      <div className="event-mgmt-stats">
                        <div className="ev-stat">
                          <span className="ev-stat-label">Price</span>
                          <span className="ev-stat-val price">₹ {ev.price}</span>
                        </div>
                        <div className="ev-stat">
                          <span className="ev-stat-label">Total</span>
                          <span className="ev-stat-val">{ev.total_tickets}</span>
                        </div>
                        <div className="ev-stat">
                          <span className="ev-stat-label">Booked</span>
                          <span className="ev-stat-val booked">{booked}</span>
                        </div>
                        <div className="ev-stat">
                          <span className="ev-stat-label">Available</span>
                          <span className={`ev-stat-val ${ev.available_tickets === 0 ? 'zero' : 'avail'}`}>{ev.available_tickets}</span>
                        </div>
                      </div>

                      <div style={{ marginTop:12 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'#64748b', marginBottom:6 }}>
                          <span>{booked} booked</span><span>{pct}% full</span>
                        </div>
                        <div className="progress-bar" style={{ height:6 }}>
                          <div className="progress-fill" style={{ width:`${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          }
        </div>
      )}
    </div>
  );
}
