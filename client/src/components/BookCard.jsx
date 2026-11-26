import React from 'react';
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  if (!book) return null;

  const isAvailable = (book.availableCopies ?? 0) > 0;

  return (
    <div className="book-card" data-testid={`book-card-${book.id}`}>
      <div className="book-card-top">
        <span className="genre-badge">
          {book.genre?.name || 'General'}
        </span>
        <span className={`status-badge ${isAvailable ? 'available' : 'unavailable'}`}>
          {isAvailable ? `${book.availableCopies} available` : 'Checked out'}
        </span>
      </div>

      <div className="book-card-body">
        <h3 className="book-title" title={book.title}>
          {book.title}
        </h3>
        <p className="book-author">by {book.author}</p>
        
        <div className="book-meta">
          {book.publicationYear && (
            <span className="meta-item">📅 {book.publicationYear}</span>
          )}
          {book.isbn && (
            <span className="meta-item isbn">ISBN: {book.isbn}</span>
          )}
        </div>
      </div>

      <div className="book-card-footer">
        <Link to={`/books/${book.id}`} className="view-detail-btn">
          View Details →
        </Link>
      </div>
    </div>
  );
}
