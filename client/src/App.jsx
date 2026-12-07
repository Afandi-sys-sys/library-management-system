import { Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import NotFound from './pages/NotFound.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import BorrowingPage from './pages/BorrowingPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

export default function App() {
  return <AuthProvider><ReadingListProvider>
    <div className="app-shell">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/borrow" element={<ProtectedRoute><BorrowingPage /></ProtectedRoute>} />
          <Route path="/spaces/book" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="LIBRARIAN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer"><span>Open Shelf · A library for curious minds</span><span>Read more. Discover more.</span></footer>
    </div>
  </ReadingListProvider></AuthProvider>;
}
