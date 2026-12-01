import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function BorrowRequestPage() {
  const { readingList, clearList, removeBook } = useReadingList();
  const { token, user } = useAuth();

  const [loanDays, setLoanDays] = useState('14');
  const [notes, setNotes] = useState('');
  const [submittedRequests, setSubmittedRequests] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  const authToken = token || localStorage.getItem('token');

  const fetchMyRequests = useCallback(async () => {
    if (!authToken) return;
    setLoadingHistory(true);
    try {
      const response = await fetch(`${apiUrl}/borrow-requests/my`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setMyRequests(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Failed to load borrow request history:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (readingList.length === 0) {
      setError('Add at least one book to your reading list before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          bookIds: readingList.map((b) => b.id),
          loanDays: Number(loanDays),
          notes: notes.trim() || undefined,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message;
        throw new Error(msg || 'Failed to submit borrow request.');
      }

      const created = Array.isArray(result.data) ? result.data : [result];
      setSubmittedRequests(created);
      clearList();
      setNotes('');
      fetchMyRequests();
    } catch (err) {
      setError(err.message || 'Unable to submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-container">
      <Link to="/reading-list" className="back-link">
        ← Back to Reading List
      </Link>

      <div className="detail-card">
        <h1 className="page-title">Submit Borrow Request</h1>
        <p className="page-subtitle" style={{ marginBottom: '1.5rem' }}>
          Request books from your reading list for account{' '}
          <strong>{user?.email || 'Member'}</strong>.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {submittedRequests && (
          <div className="alert alert-success" role="status">
            Successfully submitted <strong>{submittedRequests.length}</strong>{' '}
            borrow request(s)! Your requests are pending librarian approval.
          </div>
        )}

        {readingList.length === 0 ? (
          <div className="empty-mini-state">
            <p>
              Your reading list is empty. Add titles from the catalog to submit a
              borrow request.
            </p>
            <Link
              to="/"
              className="retry-btn"
              style={{ display: 'inline-block', marginTop: '1rem' }}
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="borrow-books-preview">
              <h2 className="section-heading">
                Selected Books ({readingList.length})
              </h2>
              <div className="booking-items">
                {readingList.map((book) => (
                  <div key={book.id} className="booking-item">
                    <div>
                      <strong>{book.title}</strong>
                      <p className="booking-item-meta">by {book.author}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBook(book.id)}
                      className="btn-danger-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="loan-days" className="form-label">
                  Loan Duration
                </label>
                <select
                  id="loan-days"
                  value={loanDays}
                  onChange={(e) => setLoanDays(e.target.value)}
                  className="form-input"
                >
                  <option value="7">7 Days</option>
                  <option value="14">14 Days (Standard)</option>
                  <option value="21">21 Days</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="borrow-notes" className="form-label">
                  Notes (Optional)
                </label>
                <input
                  id="borrow-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Pickup at main desk"
                  className="form-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-full"
            >
              {submitting ? 'Submitting Request...' : 'Confirm Borrow Request'}
            </button>
          </form>
        )}
      </div>

      {/* Patron Borrow Request History */}
      <div className="detail-card">
        <h2 className="section-heading">
          My Borrow Requests ({myRequests.length})
        </h2>
        {loadingHistory ? (
          <p className="state-text">Loading your borrow requests...</p>
        ) : myRequests.length === 0 ? (
          <div className="empty-mini-state">
            <p>You have not submitted any borrow requests yet.</p>
          </div>
        ) : (
          <div className="booking-items">
            {myRequests.map((reqItem) => (
              <div key={reqItem.id} className="booking-item">
                <div>
                  <h3 className="booking-item-title">
                    {reqItem.book?.title || 'Book'}
                  </h3>
                  <p className="booking-item-meta">
                    Due: {new Date(reqItem.dueDate).toLocaleDateString()}
                    {reqItem.returnDate &&
                      ` • Returned: ${new Date(reqItem.returnDate).toLocaleDateString()}`}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  {reqItem.fineAmount > 0 && (
                    <span className="status-badge unavailable">
                      Fine: ${Number(reqItem.fineAmount).toFixed(2)}
                    </span>
                  )}
                  <span className={`status-pill status-${reqItem.status.toLowerCase()}`}>
                    {reqItem.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
