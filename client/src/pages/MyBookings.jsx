import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getError, money } from '../utils';

export default function MyBookings() {
  const location = useLocation();
  const { setWallet } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  const load = () =>
    api.get('/bookings/my')
      .then((res) => setBookings(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    try {
      const { data } = await api.put(`/bookings/${id}/cancel`);
      setWallet(data.walletBalance);
      setSuccess(`Booking cancelled. ${money(data.refunded)} has been refunded to your wallet.`);
      setError('');
      load();
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className="container section">
      <h1 className="page-title">My Bookings</h1>
      {success && <div className="alert alert--success">{success}</div>}
      {error && <div className="alert alert--error">{error}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : bookings.length === 0 ? (
        <div className="empty"><h3>No bookings yet</h3><p>Find an event and book your first ticket.</p><Link to="/" className="btn btn--primary">Browse events</Link></div>
      ) : (
        <div className="booking-list">
          {bookings.map((b) => {
            const upcoming = b.event && new Date(b.event.date) > new Date();
            return (
              <div className="booking-item card" key={b._id}>
                <div className="booking-item__main">
                  <h3>{b.event ? b.event.title : 'Event removed'}</h3>
                  {b.event && <p className="muted">{formatDate(b.event.date)} · {b.event.venue}, {b.event.city}</p>}
                  <p>Seats: <strong>{b.seats.join(', ')}</strong></p>
                  <p className="muted">Booked on {formatDate(b.createdAt)}</p>
                </div>
                <div className="booking-item__side">
                  <span className={`badge ${b.status === 'confirmed' ? 'badge--ok' : 'badge--danger'}`}>{b.status}</span>
                  <strong>{money(b.totalAmount)}</strong>
                  {b.status === 'confirmed' && upcoming && (
                    <button className="btn btn--outline btn--sm" onClick={() => cancel(b._id)}>Cancel</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
