import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function BorrowRequestPage() {
  const { readingList, clearList, removeBook } = useReadingList();
  const { user } = useAuth();

  const [pickupDate, setPickupDate] = useState(
    () => new Date().toISOString().split('T')[0],
  );
  const [loanDays, setLoanDays] = useState('14');
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (readingList.length === 0) {
      setError('Add at least one book to your reading list before submitting.');
      return;
    }

    const requestRecord = {
      id: `REQ-${Date.now()}`,
      patron: user?.email || 'Member',
      pickupDate,
      loanDays: Number(loanDays),
      books: readingList,
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('borrowRequests') || '[]');
      localStorage.setItem(
        'borrowRequests',
        JSON.stringify([requestRecord, ...(Array.isArray(existing) ? existing : [])]),
      );
    } catch (err) {
      console.error('Failed to store borrow request:', err);
    }

    setSubmittedRequest(requestRecord);
    clearList();
  };

  if (submittedRequest) {
    return (
      <div className="detail-container">
        <div className="detail-card">
          <div className="state-icon" style={{ textAlign: 'center' }}>✅</div>
          <h1 className="detail-title" style={{ textAlign: 'center' }}>
            Borrow Request Submitted
          </h1>
          <p className="state-text" style={{ textAlign: 'center' }}>
            Reference <strong>{submittedRequest.id}</strong> for{' '}
            <strong>{submittedRequest.books.length}</strong> book(s). Ready for pickup on{' '}
            <strong>{submittedRequest.pickupDate}</strong> ({submittedRequest.loanDays}-day loan).
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
            <Link to="/" className="retry-btn">
              Back to Catalog
            </Link>
            <Link to="/space-booking" className="btn-outline-sm">
              Book a Study Space
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-container">
      <Link to="/reading-list" className="back-link">
        ← Back to Reading List
      </Link>

      <div className="detail-card">
        <h1 className="page-title">Submit Borrow Request</h1>
        <p className="page-subtitle" style={{ marginBottom: '1.5rem' }}>
          Confirm pickup details for the books in your reading list.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {readingList.length === 0 ? (
          <div className="empty-mini-state">
            <p>Your reading list is empty. Add titles from the catalog to submit a borrow request.</p>
            <Link to="/" className="retry-btn" style={{ display: 'inline-block', marginTop: '1rem' }}>
              Browse Catalog
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="borrow-books-preview">
              <h2 className="section-heading">Selected Books ({readingList.length})</h2>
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
                <label htmlFor="pickup-date" className="form-label">
                  Preferred Pickup Date
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  value={pickupDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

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
            </div>

            <button type="submit" className="btn-primary-full">
              Confirm Borrow Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
