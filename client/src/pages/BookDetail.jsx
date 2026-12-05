import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getBook, getErrorMessage } from '../api/books.js';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [requesting, setRequesting] = useState(false);
  const { isAuthenticated } = useAuth();
  const { readingList, dispatch } = useReadingList();
  const navigate = useNavigate();
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading'); setBook(null); setError('');
    getBook(id, controller.signal).then(item => {
      if (!controller.signal.aborted) { setBook(item); setStatus('success'); }
    }).catch(err => {
      if (!controller.signal.aborted) { setError(getErrorMessage(err)); setStatus(err?.response?.status === 404 ? 'not-found' : 'error'); }
    });
    return () => controller.abort();
  }, [id]);

  async function requestBorrow() {
    if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: `/books/${id}` } } }); return; }
    setError(''); setNotice(''); setRequesting(true);
    try { await api.post('/borrow-requests', { bookId: id }); setNotice('Borrow request submitted. Track its progress in My borrowing.'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setRequesting(false); }
  }

  if (status === 'loading') return <div className="detail-state"><div className="spinner" /><p>Opening your book…</p></div>;
  if (status === 'not-found') return <div className="state-panel detail-state"><h2>Book not found</h2><p>This book may have moved off the shelf.</p><Link className="primary-button" to="/">Back to catalog</Link></div>;
  if (status === 'error') return <div className="state-panel detail-state"><h2>Unable to open this book</h2><p>{error}</p><Link className="primary-button" to="/">Back to catalog</Link></div>;
  const genre = book.genre?.name || book.genreName || 'Not specified';
  const saved = readingList.some(item => item.id === book.id);
  return <section className="detail-page">
    <Link className="back-link" to="/">← Back to the collection</Link>
    <div className="detail-layout"><div className="detail-cover"><span className="cover-stamp">OPEN<br />SHELF</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span><span className="cover-spine" /></div>
      <div className="detail-copy"><p className="eyebrow">BOOK DETAILS</p><span className="genre-tag">{genre}</span><h1>{book.title}</h1><p className="detail-author">Written by <strong>{book.author}</strong></p><p className="detail-description">{book.description || 'A new discovery is waiting between these covers. Visit your library to learn more about this title.'}</p>
        <dl className="book-facts"><div><dt>ISBN</dt><dd>{book.isbn || 'Not provided'}</dd></div><div><dt>GENRE</dt><dd>{genre}</dd></div><div><dt>AVAILABLE COPIES</dt><dd>{book.availableCopies ?? book.totalCopies ?? 'Ask at the library'}</dd></div><div><dt>TOTAL COPIES</dt><dd>{book.totalCopies ?? 'Not listed'}</dd></div></dl>
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-success" role="status">{notice}</p>}
        <div className="detail-actions"><button className="primary-button" type="button" onClick={requestBorrow} disabled={requesting}>{requesting ? 'Submitting…' : 'Request to borrow'}</button><button className="secondary-button" type="button" onClick={() => dispatch({ type: saved ? 'REMOVE_BOOK' : 'ADD_BOOK', payload: saved ? book.id : book })}>{saved ? 'Remove from reading list' : 'Save to reading list'}</button></div>
      </div></div>
  </section>;
}