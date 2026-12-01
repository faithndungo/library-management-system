import React from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { addBook, removeBook, isInList } = useReadingList();

  if (!book) return null;

  const isAvailable = (book.availableCopies ?? 0) > 0;
  const inList = isInList(book.id);

  const handleToggleReadingList = () => {
    if (inList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  };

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

      <div className="book-card-footer book-card-actions">
        <button
          type="button"
          onClick={handleToggleReadingList}
          className={`reading-list-toggle-btn ${inList ? 'in-list' : ''}`}
        >
          {inList ? '✓ In Reading List' : '+ Reading List'}
        </button>
        <Link to={`/books/${book.id}`} className="view-detail-btn">
          View Details →
        </Link>
      </div>
    </div>
  );
}
