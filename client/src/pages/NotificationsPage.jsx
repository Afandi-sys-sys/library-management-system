import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/notifications/mine');
      setItems(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function markRead(id) {
    setSaving(true);
    setError('');
    try {
      await api.patch(`/notifications/${id}/read`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function markAllRead() {
    setSaving(true);
    setError('');
    try {
      await api.patch('/notifications/read-all');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const unread = items.filter(item => !item.readAt).length;

  return <section className="catalog-section workflow-page">
    <div className="catalog-heading">
      <div><p className="eyebrow">YOUR LIBRARY UPDATES</p><h2>Notifications</h2></div>
      <button className="text-button" type="button" onClick={markAllRead} disabled={!unread || saving}>Mark all as read</button>
    </div>
    <p className="catalog-subtitle">{unread} unread {unread === 1 ? 'notification' : 'notifications'}</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <section className="workflow-panel">
      {loading ? <p className="muted-copy">Loading notifications…</p> :
        items.length === 0 ? <div className="state-panel"><h2>You're all caught up</h2><p>Updates about your borrowing requests and study-space bookings will appear here.</p></div> :
        <div className="record-list">{items.map(item => <article className="record-card" key={item.id}>
          <div className="record-main">
            <span className="status-pill">{item.type.replaceAll('_', ' ')}</span>
            <p>{item.message}</p>
            <small className="muted-copy">{new Date(item.createdAt).toLocaleString()}</small>
          </div>
          {!item.readAt && <button className="text-button" type="button" disabled={saving} onClick={() => markRead(item.id)}>Mark as read</button>}
          {item.readAt && <span className="muted-copy">Read</span>}
        </article>)}</div>}
    </section>
  </section>;
}
