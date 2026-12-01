import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ReadingListProvider } from './context/ReadingListContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingListPage from './pages/ReadingListPage';
import BorrowRequestPage from './pages/BorrowRequestPage';
import SpaceBookingPage from './pages/SpaceBookingPage';

export default function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <div className="app-container">
          <Navbar />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/reading-list" element={<ReadingListPage />} />
              <Route
                path="/borrow"
                element={
                  <ProtectedRoute>
                    <BorrowRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/space-booking"
                element={
                  <ProtectedRoute>
                    <SpaceBookingPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>

          <footer className="footer">
            <p>&copy; {new Date().getFullYear()} Athenaeum Library Management System. All rights reserved.</p>
          </footer>
        </div>
      </ReadingListProvider>
    </AuthProvider>
  );
}
