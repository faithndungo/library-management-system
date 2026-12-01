import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

export default function SpaceBookingPage() {
  const { token } = useAuth();
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const authToken = token || localStorage.getItem('token');

  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadSpacesAndBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [spacesRes, bookingsRes] = await Promise.all([
        fetch(`${apiUrl}/bookings/spaces`),
        authToken
          ? fetch(`${apiUrl}/bookings/my`, {
              headers: { Authorization: `Bearer ${authToken}` },
            })
          : Promise.resolve(null),
      ]);

      if (spacesRes.ok) {
        const spacesData = await spacesRes.json();
        const list = Array.isArray(spacesData) ? spacesData : [];
        setSpaces(list);
        if (list.length > 0 && !spaceId) {
          setSpaceId(list[0].id);
        }
      }

      if (bookingsRes && bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      }
    } catch (err) {
      console.error('Failed to load study spaces or bookings:', err);
      setError('Unable to load study spaces from the server.');
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    loadSpacesAndBookings();
  }, [loadSpacesAndBookings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!spaceId || !date || !startTime || !endTime) {
      setError('Please select a study space, date, start time, and end time.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          spaceId,
          date,
          startTime,
          endTime,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
        throw new Error(msg || 'Failed to create booking.');
      }

      setBookings((prev) => [data, ...prev]);
      setSuccessMessage(
        `Reservation confirmed for ${data.space?.name || 'Study Space'} on ${date} (${startTime} – ${endTime}).`,
      );
      setNotes('');
    } catch (err) {
      setError(err.message || 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setError('');
    try {
      const response = await fetch(`${apiUrl}/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to cancel booking.');
      }

      const updated = await response.json();
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? updated : item)),
      );
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.');
    }
  };

  return (
    <div className="booking-page">
      <section className="page-header">
        <h1 className="page-title">Reserve a Library Study Space</h1>
        <p className="page-subtitle">
          Book quiet study pods, collaborative group rooms, or research suites with live conflict checking.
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
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                className="form-input"
                required
                disabled={loading || spaces.length === 0}
              >
                {spaces.length === 0 ? (
                  <option value="">Loading study spaces...</option>
                ) : (
                  spaces.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.capacity} seats{item.location ? `, ${item.location}` : ''})
                    </option>
                  ))
                )}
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

            <button
              type="submit"
              disabled={submitting || spaces.length === 0}
              className="btn-primary-full"
            >
              {submitting ? 'Checking Availability...' : 'Confirm Space Booking'}
            </button>
          </form>
        </div>

        <div className="booking-list-card">
          <h2 className="section-heading">
            Your Reservations ({bookings.length})
          </h2>

          {loading ? (
            <p className="state-text">Loading reservations...</p>
          ) : bookings.length === 0 ? (
            <div className="empty-mini-state">
              <p>You have no upcoming study space reservations.</p>
            </div>
          ) : (
            <div className="booking-items">
              {bookings.map((item) => (
                <div key={item.id} className="booking-item">
                  <div className="booking-item-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h3 className="booking-item-title" style={{ marginBottom: 0 }}>
                        {item.space?.name || 'Study Space'}
                      </h3>
                      <span className={`status-pill status-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="booking-item-meta">
                      📅 {String(item.date).split('T')[0]} &nbsp;•&nbsp; 🕒 {item.startTime} – {item.endTime}
                    </p>
                    {item.notes && (
                      <p className="booking-item-notes">{item.notes}</p>
                    )}
                  </div>
                  {item.status === 'CONFIRMED' && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(item.id)}
                      className="btn-danger-sm"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
