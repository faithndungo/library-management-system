import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'OVERDUE', 'RETURNED', 'REJECTED'];

export default function AdminBorrowRequestsPage() {
  const { token } = useAuth();
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const authToken = token || localStorage.getItem('token');

  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [returnDates, setReturnDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const response = await fetch(`${apiUrl}/borrow-requests${query}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to load borrow requests.');
      }
      const data = await response.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load borrow requests.');
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken, statusFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleStatusUpdate = async (requestId, nextStatus) => {
    setError('');
    setActionMessage('');
    try {
      const payload = { status: nextStatus };
      if (nextStatus === 'RETURNED' && returnDates[requestId]) {
        payload.returnDate = returnDates[requestId];
      }

      const response = await fetch(`${apiUrl}/borrow-requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      const updated = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(updated.message || 'Failed to update borrow request.');
      }

      setRequests((prev) =>
        prev.map((item) => (item.id === requestId ? updated : item)),
      );

      if (nextStatus === 'RETURNED') {
        setActionMessage(
          `Marked "${updated.book?.title}" as returned. Calculated fine: $${Number(updated.fineAmount || 0).toFixed(2)}.`,
        );
      } else {
        setActionMessage(
          `Updated request for "${updated.book?.title}" to ${updated.status}.`,
        );
      }
    } catch (err) {
      setError(err.message || 'Action failed.');
    }
  };

  return (
    <div className="admin-page">
      <section className="page-header">
        <h1 className="page-title">Manage Borrow Requests</h1>
        <p className="page-subtitle">
          Approve patron requests, track overdue loans, and record returns with automatic late fine calculation.
        </p>
      </section>

      <div className="controls-card" style={{ marginBottom: '1.5rem' }}>
        <div className="genre-pills" role="group" aria-label="Filter borrow requests by status">
          <span className="filter-label">Status:</span>
          {STATUS_FILTERS.map((status) => (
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
          <p className="state-text">Loading borrow requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="state-container">
          <div className="state-icon">📋</div>
          <h3 className="state-title">No Borrow Requests Found</h3>
          <p className="state-text">
            No borrow requests match the selected status filter.
          </p>
        </div>
      ) : (
        <div className="admin-list">
          {requests.map((item) => (
            <div key={item.id} className="admin-row-card">
              <div className="admin-row-main">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                  <h3 className="booking-item-title" style={{ marginBottom: 0 }}>
                    {item.book?.title || 'Unknown Book'}
                  </h3>
                  <span className={`status-pill status-${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                  {item.fineAmount > 0 && (
                    <span className="status-badge unavailable">
                      Fine: ${Number(item.fineAmount).toFixed(2)}
                    </span>
                  )}
                </div>

                <p className="booking-item-meta">
                  Patron: <strong>{item.user?.name || item.user?.email}</strong> ({item.user?.email})
                </p>
                <p className="booking-item-meta">
                  Requested: {new Date(item.requestDate).toLocaleDateString()} &nbsp;•&nbsp;
                  Due: <strong>{new Date(item.dueDate).toLocaleDateString()}</strong>
                  {item.returnDate &&
                    ` • Returned: ${new Date(item.returnDate).toLocaleDateString()}`}
                </p>
              </div>

              <div className="admin-row-actions">
                {item.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item.id, 'APPROVED')}
                      className="btn-primary-sm"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item.id, 'REJECTED')}
                      className="btn-danger-sm"
                    >
                      Reject
                    </button>
                  </>
                )}

                {(item.status === 'APPROVED' || item.status === 'OVERDUE') && (
                  <>
                    <input
                      type="date"
                      aria-label={`Return date for ${item.book?.title}`}
                      value={
                        returnDates[item.id] ||
                        new Date().toISOString().split('T')[0]
                      }
                      onChange={(e) =>
                        setReturnDates((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="form-input-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(item.id, 'RETURNED')}
                      className="btn-primary-sm"
                    >
                      Mark Returned
                    </button>
                    {item.status === 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(item.id, 'OVERDUE')}
                        className="btn-danger-sm"
                      >
                        Mark Overdue
                      </button>
                    )}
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
