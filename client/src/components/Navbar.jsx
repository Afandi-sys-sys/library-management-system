import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { readingList } = useReadingList();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate('/'); }

  return <header className="site-header">
    <Link className="brand" to="/" aria-label="Open Shelf home">
      <span className="brand-mark">OS</span>
      <span>open<span className="brand-accent">shelf</span><small>YOUR COMMUNITY LIBRARY</small></span>
    </Link>
    <nav className="header-nav" aria-label="Main navigation">
      <Link className="header-link" to="/">Explore books <span aria-hidden="true">↗</span></Link>
      <Link className="header-link" to="/reading-list">Reading list <span className="nav-count">{readingList.length}</span></Link>
      {isAuthenticated && <Link className="header-link" to="/borrow">My borrowing</Link>}
      {isAuthenticated && <Link className="header-link" to="/notifications">Notifications</Link>}
      {isAuthenticated && <Link className="header-link" to="/spaces/book">Book a space</Link>}
      {!isAuthenticated && <Link className="header-link" to="/spaces/book">Book a space</Link>}
      {isAuthenticated && user?.role === 'LIBRARIAN' && <Link className="header-link" to="/admin">Admin</Link>}
      {isAuthenticated ? <>
        <span className="nav-user">{user?.name || user?.email || 'Member'}</span>
        <button className="nav-action" type="button" onClick={handleLogout}>Log out</button>
      </> : <>
        <Link className="nav-action" to="/login">Log in</Link>
        <Link className="nav-action nav-action-filled" to="/register">Join</Link>
      </>}
    </nav>
  </header>;
}
