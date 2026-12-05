import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';

const statusLabels = { REQUESTED: 'Awaiting librarian review', APPROVED: 'Approved · awaiting collection', BORROWED: 'Borrowed', RETURNED: 'Returned', OVERDUE: 'Overdue', CANCELLED: 'Cancelled' };

export default function BorrowingPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadRequests = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get('/borrow-requests/mine'); setRequests(Array.isArray(response.data) ? response.data : []); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadRequests(); }, [loadRequests]);
  async function cancelRequest(id) {
    setError('');
    try { await api.patch(`/borrow-requests/${id}`, { status: 'CANCELLED' }); await loadRequests(); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  return <section className="catalog-section workflow-page">
    <div className="catalog-heading"><div><p className="eyebrow">YOUR LIBRARY ACTIVITY</p><h2>Borrowing history</h2></div><p className="catalog-subtitle">Track requests, due dates and returns.</p></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <section className="workflow-panel">
      <div className="panel-heading"><h3>My borrow requests</h3><button className="text-button" type="button" onClick={loadRequests}>Refresh</button></div>
      {loading ? <p className="muted-copy">Loading your borrowing activity…</p> : requests.length === 0 ? <div className="state-panel"><h2>No borrowing activity yet</h2><p>Explore the catalogue and request a book to see it here.</p><Link className="primary-button" to="/">Browse books</Link></div> : <div className="record-list">{requests.map(request => <article className="record-card" key={request.id}>
        <div className="record-main"><strong>{request.bookTitle}</strong><p>by {request.bookAuthor}</p><span className="status-pill">{statusLabels[request.status] || request.status}</span></div>
        <dl className="record-facts"><div><dt>Requested</dt><dd>{new Date(request.requestDate).toLocaleDateString()}</dd></div><div><dt>Due date</dt><dd>{request.dueDate ? new Date(request.dueDate).toLocaleDateString() : 'Not assigned'}</dd></div><div><dt>Fine</dt><dd>KSh {Number(request.fineAmount || 0).toFixed(2)}</dd></div></dl>
        {request.status === 'REQUESTED' && <button className="text-button danger-text" type="button" onClick={() => cancelRequest(request.id)}>Cancel request</button>}
      </article>)}</div>}
    </section>
  </section>;
}