import { useState } from 'react';

const spaces = [
  { id: 'quiet-room', name: 'Quiet Study Room · 1–2 people' },
  { id: 'group-room', name: 'Group Study Room · up to 6 people' },
  { id: 'window-desk', name: 'Window Desk · 1 person' },
];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setError('End time must be later than start time.');
      return;
    }
    // Backend space-booking endpoint is planned for the next milestone.
    setMessage('Your booking details are ready. Booking submission will be connected when the space API is available.');
  }

  const today = new Date();
  const minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  return <section className="auth-page booking-page"><div className="auth-card booking-card">
    <p className="eyebrow">FIND YOUR FOCUS</p><h1>Reserve a study space.</h1><p className="auth-intro">Choose a space and time for your next study session.</p>
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>Study space<select name="spaceId" required value={form.spaceId} onChange={handleChange}><option value="">Choose a space</option>{spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}</select></label>
      <label>Date<input name="date" type="date" min={minDate} required value={form.date} onChange={handleChange} /></label>
      <div className="time-fields"><label>Start time<input name="startTime" type="time" required value={form.startTime} onChange={handleChange} /></label><label>End time<input name="endTime" type="time" required value={form.endTime} onChange={handleChange} /></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <button className="primary-button form-submit" type="submit">Review booking request</button>
    </form>
    <p className="booking-disclaimer">This form is currently a UI milestone. It does not create a confirmed reservation yet.</p>
  </div></section>;
}
