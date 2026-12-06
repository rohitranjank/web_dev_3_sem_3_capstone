import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getError, money } from '../utils';

export default function Checkout() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user, setWallet } = useAuth();
  const seats = state?.seats;
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!seats?.length) return navigate(`/events/${id}`, { replace: true });
    api.get(`/events/${id}`).then((res) => setEvent(res.data)).catch((e) => setError(getError(e)));
    api.get('/wallet').then((res) => setWallet(res.data.balance)).catch(() => {}); // always show the latest balance
  }, [id]);

  if (!seats?.length) return null;
  if (!event) return <div className="container section">{error ? <div className="alert alert--error">{error}</div> : <p className="muted center">Loading...</p>}</div>;

  const amount = seats.length * event.price;
  const balance = user.walletBalance || 0;
  const shortfall = amount - balance;
  const enough = shortfall <= 0;

  const handlePay = async () => {
    setPaying(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', { eventId: id, seats });
      setWallet(data.walletBalance);
      navigate('/my-bookings', { state: { success: `Payment of ${money(amount)} successful from your wallet. Booking confirmed!` } });
    } catch (err) {
      setError(getError(err));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="page-title">Payment</h1>
      <div className="checkout-page">
        <div className="card pay-card">
          <h2>Order summary</h2>
          <h3>{event.title}</h3>
          <p className="muted">{formatDate(event.date)}</p>
          <p className="muted">{event.venue}, {event.city}</p>
          <dl className="pay-lines">
            <div><dt>Seats</dt><dd>{seats.join(', ')}</dd></div>
            <div><dt>Price per seat</dt><dd>{money(event.price)}</dd></div>
            <div><dt>Number of seats</dt><dd>{seats.length}</dd></div>
            <div className="pay-total"><dt>Total payable</dt><dd>{money(amount)}</dd></div>
          </dl>
          <Link to={`/events/${id}`} className="back-link">Change seats</Link>
        </div>

        <div className="card pay-card">
          <h2>Pay with wallet</h2>
          <div className="wallet-line">
            <span>Wallet balance</span>
            <strong className={enough ? '' : 'text-danger'}>{money(balance)}</strong>
          </div>
          <div className="wallet-line">
            <span>Balance after payment</span>
            <strong>{enough ? money(balance - amount) : '-'}</strong>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          {enough ? (
            <button className="btn btn--primary btn--block" onClick={handlePay} disabled={paying}>
              {paying ? 'Processing payment...' : `Pay ${money(amount)}`}
            </button>
          ) : (
            <>
              <div className="alert alert--info">Your wallet is short by {money(shortfall)}. Add money to continue.</div>
              <Link to="/wallet" state={{ from: `/checkout/${id}`, seats, suggested: shortfall }} className="btn btn--primary btn--block">
                Add {money(shortfall)} to wallet
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
