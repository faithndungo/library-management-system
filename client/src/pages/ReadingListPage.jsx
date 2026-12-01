import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [borrowReceipt, setBorrowReceipt] = useState(null);

  const handleProceedToBorrow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/borrow' } } });
      return;
    }
    navigate('/borrow');
  };

  return (
    <div className="reading-list-page">
      <section className="page-header-row">
        <div>
          <h1 className="page-title">Your Reading List</h1>
          <p className="page-subtitle">
            {isAuthenticated
              ? `Saved titles for ${user?.name || user?.email}. Submit a borrow request when ready.`
              : 'Your reading list is saved locally. Sign in to merge it with your account and submit a borrow request.'}
          </p>
        </div>

        {readingList.length > 0 && (
          <div className="reading-list-actions">
            <button
              type="button"
              onClick={clearList}
              className="btn-outline-danger"
            >
              Clear List
            </button>
            <button
              type="button"
              onClick={handleProceedToBorrow}
              className="btn-primary"
            >
              Proceed to Borrow Request →
            </button>
          </div>
        )}
      </section>

      {borrowReceipt && (
        <div className="alert alert-success" role="status">
          {borrowReceipt}
        </div>
      )}

      {readingList.length === 0 ? (
        <div className="state-container">
          <div className="state-icon">📚</div>
          <h3 className="state-title">Your Reading List is Empty</h3>
          <p className="state-text">
            Browse the library catalog and add books you would like to read or borrow.
          </p>
          <Link to="/" className="retry-btn">
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="reading-list-grid">
          {readingList.map((book) => (
            <div key={book.id} className="reading-list-item">
              <div className="reading-list-item-info">
                <span className="genre-badge">{book.genre?.name || 'General'}</span>
                <Link to={`/books/${book.id}`} className="reading-list-book-title">
                  {book.title}
                </Link>
                <p className="book-author">by {book.author}</p>
                {book.isbn && <span className="meta-item isbn">ISBN: {book.isbn}</span>}
              </div>

              <div className="reading-list-item-actions">
                <Link to={`/books/${book.id}`} className="btn-outline-sm">
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => removeBook(book.id)}
                  className="btn-danger-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
