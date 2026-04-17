// API base URL
const API = 'http://localhost:5000/api';

// ─── Auth helpers ─────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('token');
export const getUser  = () => {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
};
export const setAuth = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};
export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// ─── Fetch wrapper ────────────────────────────────────────────────────────────
const request = async (path, options = {}) => {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

// ─── API calls ────────────────────────────────────────────────────────────────
export const api = {
  register:      (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login:         (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  getEvents:     ()     => request('/events'),
  createEvent:   (body) => request('/events',        { method: 'POST', body: JSON.stringify(body) }),
  updateEvent:   (id, body) => request(`/events/${id}`, { method: 'PUT',  body: JSON.stringify(body) }),
  deleteEvent:   (id)   => request(`/events/${id}`,  { method: 'DELETE' }),
  createBooking: (body) => request('/bookings',      { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: ()     => request('/bookings/my'),
  getAllBookings: ()     => request('/bookings/all'),
  deleteBooking: (id)   => request(`/bookings/${id}`, { method: 'DELETE' }),
  getStats:      ()     => request('/bookings/stats'),
};
