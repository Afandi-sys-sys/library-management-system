import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Open Shelf home"><span className="brand-mark">OS</span><span>open<span className="brand-accent">shelf</span><small>YOUR COMMUNITY LIBRARY</small></span></Link>
        <Link className="header-link" to="/">Explore books <span aria-hidden="true">↗</span></Link>
      </header>
      <main><Routes><Route path="/" element={<HomePage />} /><Route path="/books/:id" element={<BookDetail />} /><Route path="*" element={<NotFound />} /></Routes></main>
      <footer className="site-footer"><span>Open Shelf · A library for curious minds</span><span>Read more. Discover more.</span></footer>
    </div>
  );
}