import React from 'react';

const EventDetails = ({ event, availableTickets }) => {
  const isLow = availableTickets <= 10;

  return (
    <div className="card" style={{ animationDelay: '0.1s' }}>
      <div className="card-title">Event Details</div>

      <h2 className="event-name">{event.name}</h2>
      <p className="event-dept">{event.department}</p>

      <ul className="detail-list">
        <li className="detail-item">
          <div className="detail-icon">📅</div>
          <div className="detail-content">
            <span className="detail-label">Date & Time</span>
            <span className="detail-value">{event.date}</span>
          </div>
        </li>
        <li className="detail-item">
          <div className="detail-icon">📍</div>
          <div className="detail-content">
            <span className="detail-label">Venue</span>
            <span className="detail-value">{event.venue}</span>
          </div>
        </li>
        <li className="detail-item">
          <div className="detail-icon">🎟️</div>
          <div className="detail-content">
            <span className="detail-label">Ticket Price</span>
            <span className="detail-value">
              <span className="price-badge">₹ {event.price}</span>
            </span>
          </div>
        </li>
      </ul>

      <div className="ticket-count-box">
        <span className="label">{isLow ? '⚠️ Hurry! Seats Left' : '✅ Available Tickets'}</span>
        <span className={`count ${isLow ? 'low' : ''}`}>{availableTickets}</span>
      </div>
    </div>
  );
};

export default EventDetails;
