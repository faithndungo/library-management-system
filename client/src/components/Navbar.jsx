import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { count } = useReadingList();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const isLibrarian = user?.role === 'LIBRARIAN';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo-link">
          <span className="logo-icon">📚</span>
          <div>
            <span className="logo-text">Athenaeum Library</span>
            <span className="logo-subtext">Book Catalog &amp; Patron Portal</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            Catalog
          </NavLink>

          <NavLink
            to="/reading-list"
            className={({ isActive }) =>
              `nav-item nav-reading-list ${isActive ? 'active' : ''}`
            }
          >
            <span>Reading List</span>
            <span className="nav-badge" data-testid="reading-list-count">
              {count}
            </span>
          </NavLink>

          <NavLink
            to="/space-booking"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            Book a Space
          </NavLink>

          {isLibrarian && (
            <>
              <NavLink
                to="/admin/borrow-requests"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                Manage Borrows
              </NavLink>
              <NavLink
                to="/admin/bookings"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                Manage Bookings
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-auth">
          {isAuthenticated ? (
            <div className="nav-user-group">
              <span className="nav-user-pill">
                <span className="nav-user-name">{user?.name || user?.email || 'Member'}</span>
                {user?.role && <span className="nav-user-role">{user.role}</span>}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="nav-btn-outline"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth-links">
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                Login
              </NavLink>
              <Link to="/register" className="nav-btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
