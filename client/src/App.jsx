import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

export default function App() {
  return (
    <div className="app-container">
      <header className="navbar">
        <div className="nav-inner">
          <Link to="/" className="logo-link">
            <span className="logo-icon">📚</span>
            <div>
              <span className="logo-text">Athenaeum Library</span>
              <span className="logo-subtext">Book Catalog & Patron Portal</span>
            </div>
          </Link>
          <nav className="nav-links">
            <Link to="/" className="nav-item active">Catalog</Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} Athenaeum Library Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
