import { useEffect, useState } from 'react';
import api from '../../api';
import { formatDate, getError, money } from '../../utils';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data)).catch((e) => setError(getError(e)));
  }, []);

  if (error) return <div className="alert alert--error">{error}</div>;
  if (!stats) return <p className="muted">Loading dashboard...</p>;

  const cards = [
    { label: 'Total events', value: stats.totalEvents },
    { label: 'Confirmed bookings', value: stats.totalBookings },
    { label: 'Tickets sold', value: stats.ticketsSold },
    { label: 'Revenue', value: money(stats.revenue) },
    { label: 'Registered users', value: stats.totalUsers },
  ];

  return (
    <>
      <h1 className="admin__title">Dashboard</h1>
      <div className="stats">
        {cards.map((c) => (
          <div className="stat" key={c.label}><p>{c.label}</p><strong>{c.value}</strong></div>
        ))}
      </div>

      <h2 className="admin__subtitle">Recent bookings</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Customer</th><th>Event</th><th>Seats</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {stats.recentBookings.length === 0 && <tr><td colSpan="6" className="center muted">No bookings yet</td></tr>}
            {stats.recentBookings.map((b) => (
              <tr key={b._id}>
                <td data-label="Customer">{b.user?.name || 'Deleted user'}</td>
                <td data-label="Event">{b.event?.title || 'Removed'}</td>
                <td data-label="Seats">{b.seats.join(', ')}</td>
                <td data-label="Amount">{money(b.totalAmount)}</td>
                <td data-label="Status"><span className={`badge ${b.status === 'confirmed' ? 'badge--ok' : 'badge--danger'}`}>{b.status}</span></td>
                <td data-label="Date">{formatDate(b.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
