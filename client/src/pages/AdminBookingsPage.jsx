import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const BOOKING_FILTERS = ['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function AdminBookingsPage() {
  const { token } = useAuth();
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const authToken = token || localStorage.getItem('token');

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const response = await fetch(`${apiUrl}/bookings${query}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load space bookings.');
      }
      const data = await response.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusUpdate = async (bookingId, nextStatus) => {
    setError('');
    setActionMessage('');
    try {
      const response = await fetch(`${apiUrl}/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const updated = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(updated.message || 'Failed to update booking status.');
      }

      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? updated : item)),
      );
      setActionMessage(
        `Updated reservation for "${updated.space?.name}" to ${updated.status}.`,
      );
    } catch (err) {
      setError(err.message || 'Action failed.');
    }
  };

  return (
    <div className="admin-page">
      <section className="page-header">
        <h1 className="page-title">Manage Space Bookings</h1>
        <p className="page-subtitle">
          View all patron study room reservations and update booking statuses.
        </p>
      </section>

      <div className="controls-card" style={{ marginBottom: '1.5rem' }}>
        <div className="genre-pills" role="group" aria-label="Filter bookings by status">
          <span className="filter-label">Status:</span>
          {BOOKING_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              className={`genre-pill ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="alert alert-success" role="status">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="state-container">
          <p className="state-text">Loading space bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="state-container">
          <div className="state-icon">🏛️</div>
          <h3 className="state-title">No Bookings Found</h3>
          <p className="state-text">
            No study space reservations match the selected filter.
          </p>
        </div>
      ) : (
        <div className="admin-list">
          {bookings.map((item) => (
            <div key={item.id} className="admin-row-card">
              <div className="admin-row-main">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                  <h3 className="booking-item-title" style={{ marginBottom: 0 }}>
                    {item.space?.name || 'Study Space'}
                  </h3>
                  <span className={`status-pill status-${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </div>
                <p className="booking-item-meta">
                  Booked by: <strong>{item.user?.name || item.user?.email}</strong> ({item.user?.email})
                </p>
                <p className="booking-item-meta">
                  📅 {String(item.date).split('T')[0]} &nbsp;•&nbsp; 🕒 {item.startTime} – {item.endTime}
                  {item.notes ? ` • ${item.notes}` : ''}
                </p>
              </div>

              <div className="admin-row-actions">
                {item.status === 'CONFIRMED' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item.id, 'COMPLETED')}
                      className="btn-primary-sm"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item.id, 'CANCELLED')}
                      className="btn-danger-sm"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
