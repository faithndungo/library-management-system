import React, { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, placeholder = 'Search catalog by title or author...' }) {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    // Debounces input (setTimeout + cleanup) before calling its onSearch prop
    const timer = setTimeout(() => {
      if (typeof onSearch === 'function') {
        onSearch(inputValue.trim());
      }
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [inputValue, onSearch]);

  const handleClear = () => {
    setInputValue('');
  };

  return (
    <div className="search-bar-wrapper">
      <div className="search-input-container">
        <span className="search-icon" aria-hidden="true">🔍</span>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className="search-input"
          aria-label="Search catalog books"
        />
        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            className="clear-button"
            aria-label="Clear search input"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
