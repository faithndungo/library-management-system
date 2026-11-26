import React, { useState, useEffect, useCallback } from 'react';
import BookCard from './BookCard';
import SkeletonCard from './SkeletonCard';

export default function BookGrid({ genreId = '', search = '', sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const params = new URLSearchParams();

      if (genreId) {
        params.append('genreId', genreId);
      }
      if (search) {
        params.append('search', search);
      }
      params.append('limit', '50');

      const response = await fetch(`${apiUrl}/books?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch catalog books (Status: ${response.status})`);
      }

      const result = await response.json();
      const list = Array.isArray(result) ? result : (result.data || []);
      setBooks(list);
    } catch (err) {
      console.error('Error fetching books:', err);
      setError(err.message || 'Unable to connect to the library catalog service.');
    } finally {
      setLoading(false);
    }
  }, [genreId, search]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Sort books (Stretch Goal: sort control by title or author)
  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === 'author') {
      return (a.author || '').localeCompare(b.author || '');
    }
    return (a.title || '').localeCompare(b.title || '');
  });

  // 1. Loading State (Stretch Goal: Skeleton loading UI)
  if (loading) {
    return (
      <div className="catalog-loading-section" aria-live="polite">
        <p className="state-text" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          Loading catalog books...
        </p>
        <div className="book-grid">
          {[...Array(8)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <div className="state-container" role="alert">
        <div className="state-icon">⚠️</div>
        <h3 className="state-title">Unable to Load Books</h3>
        <p className="state-text">{error}</p>
        <button type="button" onClick={fetchBooks} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  // 3. Empty State
  if (!sortedBooks || sortedBooks.length === 0) {
    return (
      <div className="state-container">
        <div className="state-icon">📖</div>
        <h3 className="state-title">No Books Found</h3>
        <p className="state-text">
          {search || genreId
            ? 'No books match your current search query or genre filter. Try clearing your filters or searching with different keywords.'
            : 'The library catalog is currently empty. Please check back later.'}
        </p>
      </div>
    );
  }

  // 4. Success State: Responsive Grid of BookCards
  return (
    <div className="catalog-results">
      <div className="catalog-stats">
        <span>Showing <strong>{sortedBooks.length}</strong> {sortedBooks.length === 1 ? 'book' : 'books'}</span>
        <span>Sorted by: <strong>{sortBy === 'author' ? 'Author (A-Z)' : 'Title (A-Z)'}</strong></span>
      </div>
      <div className="book-grid">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
