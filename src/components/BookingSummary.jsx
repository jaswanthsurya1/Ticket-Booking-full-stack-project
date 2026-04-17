import React from 'react';

const BookingSummary = ({ booking, event, bookingRef, onReset }) => {
  const ref = bookingRef || ('TKT-' + Date.now().toString().slice(-8).toUpperCase());

  return (
    <div className="summary-wrapper">
      <div className="card">
        <div className="success-icon">✅</div>
        <h2 className="summary-heading">Booking Confirmed!</h2>
        <p className="summary-sub">
          Your tickets have been booked successfully. A confirmation has been sent to{' '}
          <strong style={{ color: '#a5b4fc' }}>{booking.email}</strong>.
        </p>

        <div className="booking-id">
          Booking Reference
          <strong>{ref}</strong>
        </div>

        <table className="summary-table">
          <tbody>
            <tr><td>👤 Name</td><td>{booking.name}</td></tr>
            <tr><td>📧 Email</td><td>{booking.email}</td></tr>
            <tr><td>🏫 Department</td><td>{booking.department}</td></tr>
            <tr><td>🎭 Event</td><td>{event?.name}</td></tr>
            <tr><td>📅 Date</td><td>{event?.date}</td></tr>
            <tr><td>📍 Venue</td><td>{event?.venue}</td></tr>
            <tr><td>🎟️ Tickets Booked</td><td>{booking.tickets} ticket(s)</td></tr>
            <tr><td>💵 Price per Ticket</td><td>₹ {event?.price}</td></tr>
            <tr className="total-row">
              <td>💰 Total Amount Paid</td>
              <td>₹ {booking.total}</td>
            </tr>
          </tbody>
        </table>

        <button id="book-another" className="btn btn-primary" onClick={onReset}>
          🔄 Book Another Ticket
        </button>
        <button id="print-summary" className="btn btn-secondary" onClick={() => window.print()}>
          🖨️ Print Summary
        </button>
      </div>
    </div>
  );
};

export default BookingSummary;
