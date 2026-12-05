import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';

function formatDate(value) { return value ? new Date(value).toLocaleDateString() : '—'; }
function formatTime(value) { return value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'; }

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [spaceResponse, bookingResponse] = await Promise.all([api.get('/spaces'), api.get('/bookings/mine')]);
      setSpaces(Array.isArray(spaceResponse.data) ? spaceResponse.data : []);
      setBookings(Array.isArray(bookingResponse.data) ? bookingResponse.data : []);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function handleChange(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    setError(''); setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setMessage('');
    if (form.endTime <= form.startTime) { setError('End time must be later than start time.'); return; }
    setSaving(true);
    try {
      await api.post('/bookings', form);
      setMessage('Your study space has been reserved successfully.');
      setForm(current => ({ ...current, spaceId: '', startTime: '', endTime: '' }));
      await loadData();
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  }

  async function cancelBooking(id) {
    setError(''); setMessage('');
    try { await api.patch(`/bookings/${id}`, { status: 'CANCELLED' }); setMessage('Booking cancelled.'); await loadData(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  const today = new Date();
  const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  return <section className="catalog-section workflow-page">
    <div className="catalog-heading"><div><p className="eyebrow">FIND YOUR FOCUS</p><h2>Study space booking</h2></div><p className="catalog-subtitle">Reserve a place for your next study session.</p></div>
    <div className="workflow-grid">
      <form className="auth-card form-stack" onSubmit={handleSubmit}>
        <h3>Make a reservation</h3>
        <label>Study space<select name="spaceId" required value={form.spaceId} onChange={handleChange}><option value="">Choose a space</option>{spaces.map(space => <option key={space.id} value={space.id}>{space.name} · capacity {space.capacity}</option>)}</select></label>
        <label>Date<input name="date" type="date" min={minDate} required value={form.date} onChange={handleChange}/></label>
        <div className="time-fields"><label>Start time<input name="startTime" type="time" required value={form.startTime} onChange={handleChange}/></label><label>End time<input name="endTime" type="time" required value={form.endTime} onChange={handleChange}/></label></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <button className="primary-button form-submit" disabled={saving || !spaces.length}>{saving ? 'Reserving…' : 'Reserve study space'}</button>
        {!spaces.length && !loading && <p className="form-hint">No active study spaces are available right now.</p>}
      </form>
      <section className="workflow-panel">
        <div className="panel-heading"><h3>My bookings</h3><button className="text-button" type="button" onClick={loadData}>Refresh</button></div>
        {loading ? <p className="muted-copy">Loading bookings…</p> : bookings.length === 0 ? <div className="empty-inline"><p>You have no bookings yet.</p></div> : <div className="record-list">{bookings.map(booking => <article className="record-card" key={booking.id}>
          <div><strong>{booking.space?.name || 'Study space'}</strong><p>{formatDate(booking.date)} · {formatTime(booking.startTime)}–{formatTime(booking.endTime)}</p><span className="status-pill">{booking.status}</span></div>
          {booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED' && <button className="text-button danger-text" type="button" onClick={() => cancelBooking(booking.id)}>Cancel</button>}
        </article>)}</div>}
      </section>
    </div>
  </section>;
}