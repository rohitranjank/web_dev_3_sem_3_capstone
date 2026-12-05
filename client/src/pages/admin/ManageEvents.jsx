import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { formatDate, getError, money } from '../../utils';

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () =>
    api.get('/admin/events')
      .then((res) => setEvents(res.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.title}"? All its bookings will also be removed.`)) return;
    try {
      await api.delete(`/events/${event._id}`);
      setSuccess('Event deleted');
      setError('');
      load();
    } catch (e) {
      setError(getError(e));
    }
  };

  return (
    <>
      <div className="admin__head">
        <h1 className="admin__title">Manage Events</h1>
        <Link to="/admin/events/new" className="btn btn--primary btn--sm">+ Add event</Link>
      </div>
      {success && <div className="alert alert--success">{success}</div>}
      {error && <div className="alert alert--error">{error}</div>}

      {loading ? <p className="muted">Loading...</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Event</th><th>Category</th><th>Date</th><th>Price</th><th>Booked</th><th>Actions</th></tr></thead>
            <tbody>
              {events.length === 0 && <tr><td colSpan="6" className="center muted">No events yet. Add your first event.</td></tr>}
              {events.map((e) => (
                <tr key={e._id}>
                  <td data-label="Event"><strong>{e.title}</strong><br /><span className="muted">{e.venue}, {e.city}</span></td>
                  <td data-label="Category">{e.category}</td>
                  <td data-label="Date">{formatDate(e.date)}{new Date(e.date) < new Date() && <span className="badge badge--muted">Past</span>}</td>
                  <td data-label="Price">{money(e.price)}</td>
                  <td data-label="Booked">{e.bookedCount} / {e.totalSeats}</td>
                  <td data-label="Actions" className="actions">
                    <Link to={`/admin/events/${e._id}/attendees`} className="btn btn--outline btn--sm">Attendees</Link>
                    <Link to={`/admin/events/${e._id}/edit`} className="btn btn--outline btn--sm">Edit</Link>
                    <button className="btn btn--danger btn--sm" onClick={() => remove(e)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
