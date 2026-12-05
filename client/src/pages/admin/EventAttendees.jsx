import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api';
import { formatDate, getError, money } from '../../utils';

export default function EventAttendees() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/events/${id}/attendees`).then((res) => setData(res.data)).catch((e) => setError(getError(e)));
  }, [id]);

  if (error) return <div className="alert alert--error">{error}</div>;
  if (!data) return <p className="muted">Loading...</p>;

  const confirmed = data.bookings.filter((b) => b.status === 'confirmed');
  const seatsSold = confirmed.reduce((n, b) => n + b.seats.length, 0);

  return (
    <>
      <Link to="/admin/events" className="back">← Back to events</Link>
      <h1 className="admin__title">{data.event.title}</h1>
      <p className="muted">{formatDate(data.event.date)} · {seatsSold} of {data.event.totalSeats} seats booked · {confirmed.length} confirmed bookings</p>

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Attendee</th><th>Email</th><th>Seats</th><th>Amount</th><th>Status</th><th>Booked on</th></tr></thead>
          <tbody>
            {data.bookings.length === 0 && <tr><td colSpan="6" className="center muted">No bookings for this event yet</td></tr>}
            {data.bookings.map((b) => (
              <tr key={b._id}>
                <td data-label="Attendee">{b.user?.name || 'Deleted user'}</td>
                <td data-label="Email">{b.user?.email || '-'}</td>
                <td data-label="Seats">{b.seats.join(', ')}</td>
                <td data-label="Amount">{money(b.totalAmount)}</td>
                <td data-label="Status"><span className={`badge ${b.status === 'confirmed' ? 'badge--ok' : 'badge--danger'}`}>{b.status}</span></td>
                <td data-label="Booked on">{formatDate(b.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
