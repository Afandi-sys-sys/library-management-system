import { useEffect, useMemo, useState } from 'react';
import { getBooks, getErrorMessage } from '../api/books.js';
import BookCard from './BookCard.jsx';

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading'); setError('');
    const params = { page: 1, limit: 100 };
    if (search) params.search = search;
    if (genreId) params.genreId = genreId;
    getBooks(params, controller.signal).then((items) => {
      if (!controller.signal.aborted) { setBooks(items); setStatus('success'); }
    }).catch((err) => {
      if (!controller.signal.aborted) { setError(getErrorMessage(err)); setStatus('error'); }
    });
    return () => controller.abort();
  }, [search, genreId]);

  const sortedBooks = useMemo(() => [...books].sort((a, b) => String(a[sortBy] || '').localeCompare(String(b[sortBy] || ''), undefined, { sensitivity: 'base' })), [books, sortBy]);

  if (status === 'loading') return <section className="book-grid" aria-label="Loading books">{Array.from({ length: 8 }, (_, i) => <div className="skeleton-card" key={i}><div className="skeleton-cover" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}</section>;
  if (status === 'error') return <div className="state-panel error-panel"><span className="state-symbol">!</span><h2>We couldn’t load the shelves</h2><p>{error}</p><button className="primary-button" onClick={() => window.location.reload()}>Try again</button></div>;
  if (!sortedBooks.length) return <div className="state-panel"><span className="state-symbol">⌕</span><h2>No books found</h2><p>Try another title, author, or genre to find your next read.</p></div>;
  return <section className="book-grid" aria-label="Book catalog">{sortedBooks.map((book) => <BookCard key={book.id} book={book} />)}</section>;
}