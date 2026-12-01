import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const LIBRARY_SPACES = [
  { id: 'quiet-pod-a', name: 'Quiet Study Pod A (1–2 seats, Floor 2)' },
  { id: 'collab-room-b', name: 'Collaborative Study Room B (4–6 seats, Floor 2)' },
  { id: 'media-lab-c', name: 'Digital Media & Research Lab (8 seats, Floor 3)' },
  { id: 'archive-room', name: 'Rare Books & Archive Reading Room (4 seats, Floor 4)' },
  { id: 'conference-suite', name: 'Seminar & Group Conference Suite (12 seats, Floor 3)' },
];

const BOOKINGS_STORAGE_KEY = 'spaceBookings';

function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function SpaceBookingPage() {
  const { user } = useAuth();

  const [space, setSpace] = useState(LIBRARY_SPACES[0].id);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [bookings, setBookings] = useState(loadBookings);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch (err) {
      console.error('Failed to persist space bookings:', err);
    }
  }, [bookings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!space || !date || !startTime || !endTime) {
      setError('Please select a study space, date, start time, and end time.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const selectedSpace = LIBRARY_SPACES.find((s) => s.id === space);
    const newBooking = {
      id: `bk-${Date.now()}`,
      spaceId: space,
      spaceName: selectedSpace ? selectedSpace.name : space,
      date,
      startTime,
      endTime,
      notes: notes.trim(),
      bookedBy: user?.email || 'Member',
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [newBooking, ...prev]);
    setSuccessMessage(
      `Reservation confirmed for ${newBooking.spaceName} on ${date} (${startTime} – ${endTime}).`,
    );
    setNotes('');
  };

  const handleCancelBooking = (bookingId) => {
    setBookings((prev) => prev.filter((item) => item.id !== bookingId));
  };

  const userBookings = user?.email
    ? bookings.filter((b) => b.bookedBy === user.email)
    : bookings;

  return (
    <div className="booking-page">
      <section className="page-header">
        <h1 className="page-title">Reserve a Library Study Space</h1>
        <p className="page-subtitle">
          Book quiet study pods, collaborative group rooms, or research suites.
        </p>
      </section>

      <div className="booking-layout">
        <div className="booking-form-card">
          <h2 className="section-heading">New Space Reservation</h2>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success" role="status">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="booking-space" className="form-label">
                Study Space
              </label>
              <select
                id="booking-space"
                value={space}
                onChange={(e) => setSpace(e.target.value)}
                className="form-input"
                required
              >
                {LIBRARY_SPACES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="booking-date" className="form-label">
                Reservation Date
              </label>
              <input
                id="booking-date"
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="booking-start-time" className="form-label">
                  Start Time
                </label>
                <input
                  id="booking-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="booking-end-time" className="form-label">
                  End Time
                </label>
                <input
                  id="booking-end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="booking-notes" className="form-label">
                Purpose / Notes (Optional)
              </label>
              <input
                id="booking-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Group thesis review, quiet exam prep"
                className="form-input"
              />
            </div>

            <button type="submit" className="btn-primary-full">
              Confirm Space Booking
            </button>
          </form>
        </div>

        <div className="booking-list-card">
          <h2 className="section-heading">
            Your Reservations ({userBookings.length})
          </h2>

          {userBookings.length === 0 ? (
            <div className="empty-mini-state">
              <p>You have no upcoming study space reservations.</p>
            </div>
          ) : (
            <div className="booking-items">
              {userBookings.map((item) => (
                <div key={item.id} className="booking-item">
                  <div className="booking-item-info">
                    <h3 className="booking-item-title">{item.spaceName}</h3>
                    <p className="booking-item-meta">
                      📅 {item.date} &nbsp;•&nbsp; 🕒 {item.startTime} – {item.endTime}
                    </p>
                    {item.notes && (
                      <p className="booking-item-notes">{item.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(item.id)}
                    className="btn-danger-sm"
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
