import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';

const borrowStatuses = ['REQUESTED', 'APPROVED', 'BORROWED', 'RETURNED', 'OVERDUE', 'CANCELLED'];
const bookingStatuses = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [dueDates, setDueDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [borrowResponse, bookingResponse] = await Promise.all([api.get('/admin/borrow-requests'), api.get('/admin/bookings')]);
      setRequests(Array.isArray(borrowResponse.data) ? borrowResponse.data : []);
      setBookings(Array.isArray(bookingResponse.data) ? bookingResponse.data : []);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const metrics = useMemo(() => ({
    pending: requests.filter(item => item.status === 'REQUESTED').length,
    active: requests.filter(item => item.status === 'BORROWED').length,
    overdue: requests.filter(item => item.status === 'OVERDUE').length,
    bookings: bookings.filter(item => item.status === 'CONFIRMED').length,
  }), [requests, bookings]);

  async function updateBorrow(id, status) {
    setError(''); setNotice('');
    const body = { status };
    if (status === 'APPROVED' || status === 'BORROWED') {
      const dueDate = dueDates[id];
      if (!dueDate) { setError('Choose a due date before approving or issuing a book.'); return; }
      body.dueDate = new Date(`${dueDate}T23:59:59.000Z`).toISOString();
    }
    try {
      await api.patch(`/admin/borrow-requests/${id}`, body);
      setNotice(status === 'RETURNED' ? 'Book returned and fine calculated by the server.' : 'Borrow request updated.');
      await load();
    } catch (err) { setError(getErrorMessage(err)); }
  }
  async function updateBooking(id, status) {
    setError(''); setNotice('');
    try { await api.patch(`/admin/bookings/${id}`, { status }); setNotice('Booking status updated.'); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  return <section className="catalog-section workflow-page">
    <div className="catalog-heading"><div><p className="eyebrow">LIBRARIAN WORKSPACE</p><h2>Library operations</h2></div><button className="text-button" type="button" onClick={load}>Refresh data</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    <div className="metric-grid">
      <article className="metric-card"><span>Pending requests</span><strong>{metrics.pending}</strong></article>
      <article className="metric-card"><span>Books on loan</span><strong>{metrics.active}</strong></article>
      <article className="metric-card"><span>Overdue records</span><strong>{metrics.overdue}</strong></article>
      <article className="metric-card"><span>Confirmed bookings</span><strong>{metrics.bookings}</strong></article>
    </div>
    <section className="workflow-panel">
      <div className="panel-heading"><h3>Borrow requests</h3><span className="muted-copy">{requests.length} records</span></div>
      {loading ? <p className="muted-copy">Loading operations…</p> : requests.length === 0 ? <p className="empty-inline">No borrow requests have been submitted.</p> : <div className="record-list">{requests.map(item => <article className="record-card admin-record" key={item.id}>
        <div className="record-main"><strong>{item.bookTitle}</strong><p>{item.user?.name} · {item.user?.email}</p><span className="status-pill">{item.status}</span></div>
        <div className="admin-controls">
          <label>Due date<input type="date" value={dueDates[item.id] || (item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 10) : '')} onChange={event => setDueDates(current => ({ ...current, [item.id]: event.target.value }))}/></label>
          <label>Update status<select value={item.status} onChange={event => updateBorrow(item.id, event.target.value)}>{borrowStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
          <small>Fine: KSh {Number(item.fineAmount || 0).toFixed(2)}</small>
        </div>
      </article>)}</div>}
    </section>
    <section className="workflow-panel">
      <div className="panel-heading"><h3>Study space bookings</h3><span className="muted-copy">{bookings.length} records</span></div>
      {loading ? <p className="muted-copy">Loading bookings…</p> : bookings.length === 0 ? <p className="empty-inline">No bookings have been made.</p> : <div className="record-list">{bookings.map(item => <article className="record-card" key={item.id}>
        <div><strong>{item.space?.name || 'Study space'}</strong><p>{item.user?.name} · {item.user?.email}</p><p>{new Date(item.date).toLocaleDateString()} · {new Date(item.startTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}–{new Date(item.endTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</p><span className="status-pill">{item.status}</span></div>
        <label className="inline-status">Status<select value={item.status} onChange={event => updateBooking(item.id, event.target.value)}>{bookingStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
      </article>)}</div>}
    </section>
  </section>;
}