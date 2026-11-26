import React, { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  // Shared filter and search state
  const [search, setSearch] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [loadingGenres, setLoadingGenres] = useState(true);

  // Fetch genres from GET /genres for the genre filter
  useEffect(() => {
    async function loadGenres() {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
        const response = await fetch(`${apiUrl}/genres`);
        if (response.ok) {
          const data = await response.json();
          setGenres(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to load genres for filter:', err);
      } finally {
        setLoadingGenres(false);
      }
    }
    loadGenres();
  }, []);

  return (
    <div className="home-page">
      <section className="hero-section">
        <h1 className="hero-title">Explore the Library Catalog</h1>
        <p className="hero-subtitle">
          Browse our extensive collection of titles across speculative fiction, history, fantasy, and more. Filter by genre or search instantly.
        </p>
      </section>

      <div className="controls-card">
        {/* Search Bar with live debounce */}
        <SearchBar
          onSearch={(query) => setSearch(query)}
          placeholder="Search catalog by title or author..."
        />

        {/* Filters and Sort Row */}
        <div className="filter-row">
          {/* Genre Filter */}
          <div className="genre-pills" role="group" aria-label="Genre Filter">
            <span className="filter-label">Genre:</span>
            <button
              type="button"
              className={`genre-pill ${selectedGenreId === '' ? 'active' : ''}`}
              onClick={() => setSelectedGenreId('')}
            >
              All Genres
            </button>
            {genres.map((genre) => (
              <button
                key={genre.id}
                type="button"
                className={`genre-pill ${selectedGenreId === genre.id ? 'active' : ''}`}
                onClick={() => setSelectedGenreId(genre.id)}
              >
                {genre.name}
              </button>
            ))}
          </div>

          {/* Stretch Goal: Sort Control */}
          <div className="sort-wrapper">
            <label htmlFor="sort-select" className="filter-label">
              Sort By:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="title">Title (A-Z)</option>
              <option value="author">Author (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Book Grid: Fetches books using genreId and search */}
      <BookGrid
        genreId={selectedGenreId}
        search={search}
        sortBy={sortBy}
      />
    </div>
  );
}
