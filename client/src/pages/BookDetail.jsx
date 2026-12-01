import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookDetail() {
  // Reads the id from useParams()
  const { id } = useParams();
  const { addBook, removeBook, isInList } = useReadingList();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBookDetail() {
      setLoading(true);
      setError(null);

      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/books/${id}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Book not found in library catalog.');
          }
          throw new Error(`Failed to load book details (Status: ${response.status})`);
        }

        const data = await response.json();
        setBook(data);
      } catch (err) {
        console.error('Error fetching book detail:', err);
        setError(err.message || 'An error occurred while loading book details.');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchBookDetail();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="detail-container">
        <Link to="/" className="back-link">← Back to Catalog</Link>
        <div className="state-container" aria-live="polite">
          <div className="state-icon">⏳</div>
          <h3 className="state-title">Loading Book Details...</h3>
          <p className="state-text">Retrieving catalog metadata and circulation status.</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="detail-container">
        <Link to="/" className="back-link">← Back to Catalog</Link>
        <div className="state-container" role="alert">
          <div className="state-icon">⚠️</div>
          <h3 className="state-title">Book Not Found</h3>
          <p className="state-text">{error || 'Unable to locate the requested catalog title.'}</p>
          <Link to="/" className="retry-btn">
            Browse All Books
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = (book.availableCopies ?? 0) > 0;
  const inList = isInList(book.id);

  return (
    <div className="detail-container">
      <Link to="/" className="back-link">← Back to Catalog</Link>

      <article className="detail-card">
        <div className="detail-header">
          <div>
            <span className="genre-badge" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
              {book.genre?.name || 'General Catalog'}
            </span>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
            <span className={`status-badge ${isAvailable ? 'available' : 'unavailable'}`} style={{ fontSize: '0.875rem', padding: '0.4rem 0.9rem' }}>
              {isAvailable ? `${book.availableCopies} Available` : 'All Copies Checked Out'}
            </span>
            <button
              type="button"
              onClick={() => (inList ? removeBook(book.id) : addBook(book))}
              className={`reading-list-toggle-btn ${inList ? 'in-list' : ''}`}
            >
              {inList ? '✓ Saved in Reading List' : '+ Add to Reading List'}
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-item-label">ISBN</div>
            <div className="detail-item-value" style={{ fontFamily: 'monospace' }}>
              {book.isbn || 'N/A'}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Publication Year</div>
            <div className="detail-item-value">
              {book.publicationYear || 'Unknown'}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Total Copies</div>
            <div className="detail-item-value">
              {book.totalCopies ?? book.availableCopies ?? 1}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Available Copies</div>
            <div className="detail-item-value" style={{ color: isAvailable ? 'var(--success-text)' : 'var(--danger-text)' }}>
              {book.availableCopies ?? 0}
            </div>
          </div>
        </div>

        {book.genre?.description && (
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>About this Genre</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{book.genre.description}</p>
          </div>
        )}

        {/* Reviews Section */}
        <section className="reviews-section">
          <h2 className="reviews-title">
            <span>Patron Reviews</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              ({book.reviews?.length || 0})
            </span>
          </h2>

          {book.reviews && book.reviews.length > 0 ? (
            <div className="reviews-list">
              {book.reviews.map((rev) => (
                <div key={rev.id} className="review-item">
                  <div className="review-header">
                    <span className="reviewer-name">
                      {rev.user?.name || 'Library Patron'}
                    </span>
                    <span className="review-rating" aria-label={`${rev.rating} out of 5 stars`}>
                      {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                    </span>
                  </div>
                  {rev.comment && <p className="review-comment">{rev.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No patron reviews recorded yet for this title.
            </p>
          )}
        </section>
      </article>
    </div>
  );
}
