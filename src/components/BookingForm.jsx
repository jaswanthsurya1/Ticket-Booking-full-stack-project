import React, { useState } from 'react';

const initialForm = { name: '', email: '', department: '', tickets: '' };

const departments = [
  'Computer Science & Engineering', 'Information Technology',
  'Electronics & Communication',    'Mechanical Engineering',
  'Civil Engineering',               'Electrical Engineering',
  'Data Science & AI',               'Faculty / Staff', 'Other',
];

const BookingForm = ({ availableTickets, ticketPrice, onBook }) => {
  const [form, setForm]       = useState(initialForm);
  const [errors, setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.email.trim()) errs.email = 'Email ID is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.';
    if (!form.department) errs.department = 'Please select your department.';
    if (!form.tickets) errs.tickets = 'Number of tickets is required.';
    else if (isNaN(form.tickets) || parseInt(form.tickets) < 1) errs.tickets = 'Please enter a positive number.';
    else if (parseInt(form.tickets) > availableTickets) errs.tickets = `Only ${availableTickets} ticket(s) available.`;
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    setApiError('');
    try {
      await onBook({ tickets: parseInt(form.tickets) });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => { setForm(initialForm); setErrors({}); setApiError(''); };

  return (
    <div className="card" style={{ animationDelay: '0.2s' }}>
      <div className="card-title">Book Your Ticket</div>

      {apiError && <div className="api-error" style={{ marginBottom: 16 }}>⚠ {apiError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="name">Full Name <span>*</span></label>
          <input id="name" name="name" type="text"
            className={`form-input ${errors.name ? 'error-input' : ''}`}
            placeholder="e.g. Arjun Sharma" value={form.name} onChange={handleChange} />
          {errors.name && <p className="error-msg">⚠ {errors.name}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email ID <span>*</span></label>
          <input id="email" name="email" type="email"
            className={`form-input ${errors.email ? 'error-input' : ''}`}
            placeholder="e.g. arjun@college.edu" value={form.email} onChange={handleChange} />
          {errors.email && <p className="error-msg">⚠ {errors.email}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="department">Department <span>*</span></label>
          <select id="department" name="department"
            className={`form-input ${errors.department ? 'error-input' : ''}`}
            value={form.department} onChange={handleChange} style={{ cursor: 'pointer' }}>
            <option value="">— Select your department —</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.department && <p className="error-msg">⚠ {errors.department}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="tickets">Number of Tickets <span>*</span></label>
          <input id="tickets" name="tickets" type="number"
            min="1" max={availableTickets}
            className={`form-input ${errors.tickets ? 'error-input' : ''}`}
            placeholder={`Max ${availableTickets} tickets`} value={form.tickets} onChange={handleChange} />
          {errors.tickets && <p className="error-msg">⚠ {errors.tickets}</p>}
          {form.tickets && !errors.tickets && parseInt(form.tickets) > 0 && (
            <p style={{ marginTop: 6, fontSize: '0.82rem', color: '#94a3b8' }}>
              💰 Total: ₹ {parseInt(form.tickets) * ticketPrice}
            </p>
          )}
        </div>

        <div className="btn-row">
          <button id="submit-booking" type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? '⏳ Processing...' : '🎟️ Confirm Booking'}
          </button>
          <button id="reset-form" type="button" className="btn btn-secondary" onClick={handleReset}>
            ↺ Reset Form
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
