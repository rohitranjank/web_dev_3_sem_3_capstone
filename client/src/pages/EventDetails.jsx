import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { buildSeats, formatDate, getError, money, MAX_SEATS_PER_BOOKING, SEATS_PER_ROW } from '../utils';

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const load = () =>
    api.get(`/events/${id}`)
      .then((res) => setEvent(res.data))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, [id]);

  const toggleSeat = (seat) => {
    setError('');
    if (selected.includes(seat)) return setSelected(selected.filter((s) => s !== seat));
    if (selected.length >= MAX_SEATS_PER_BOOKING) return setError(`You can select up to ${MAX_SEATS_PER_BOOKING} seats at a time`);
    setSelected([...selected, seat]);
  };

  const handleBook = async () => {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } });
    if (selected.length === 0) return setError('Select at least one seat');
    setBooking(true);
    try {
      await api.post('/bookings', { eventId: id, seats: selected });
      navigate('/my-bookings', { state: { success: 'Booking confirmed! Your seats are reserved.' } });
    } catch (err) {
      setError(getError(err));
      setSelected([]);
      load(); // refresh the seat map
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="page-loader">Loading...</div>;
  if (!event) return <div className="container section"><div className="alert alert--error">{error || 'Event not found'}</div></div>;

  const seats = buildSeats(event.totalSeats);
  const rows = [];
  for (let i = 0; i < seats.length; i += SEATS_PER_ROW) rows.push(seats.slice(i, i + SEATS_PER_ROW));
  const isPast = new Date(event.date) < new Date();
  const total = selected.length * event.price;

  return (
    <div className="container section">
      <div className="details">
        <div className="details__banner" style={event.image ? { backgroundImage: `url(${event.image})` } : undefined} />
        <div className="details__info">
          <span className="chip">{event.category}</span>
          <h1>{event.title}</h1>
          <ul className="meta">
            <li><strong>When</strong> {formatDate(event.date)}</li>
            <li><strong>Where</strong> {event.venue}, {event.city}</li>
            <li><strong>Price</strong> {money(event.price)} per seat</li>
            <li><strong>Availability</strong> {event.seatsLeft} of {event.totalSeats} seats left</li>
          </ul>
          <p>{event.description}</p>
        </div>
      </div>

      <div className="booking card">
        <h2>Select your seats</h2>
        {isPast ? (
          <div className="alert alert--error">This event has already taken place.</div>
        ) : (
          <>
            <div className="screen">STAGE / SCREEN</div>
            <div className="seatmap">
              {rows.map((row, r) => (
                <div className="seatrow" key={r}>
                  <span className="seatrow__label">{String.fromCharCode(65 + r)}</span>
                  {row.map((seat) => {
                    const taken = event.bookedSeats.includes(seat);
                    const active = selected.includes(seat);
                    return (
                      <button key={seat} disabled={taken} onClick={() => toggleSeat(seat)}
                        className={`seat ${taken ? 'is-taken' : ''} ${active ? 'is-selected' : ''}`} title={seat} aria-label={`Seat ${seat}`}>
                        {seat.slice(1)}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="legend">
              <span><i className="seat" /> Available</span>
              <span><i className="seat is-selected" /> Selected</span>
              <span><i className="seat is-taken" /> Booked</span>
            </div>

            {error && <div className="alert alert--error">{error}</div>}
            {user?.role === 'admin' && <div className="alert alert--info">Admin accounts cannot book tickets. Please use a customer account.</div>}

            <div className="checkout">
              <div>
                <p className="muted">{selected.length ? `Seats: ${selected.join(', ')}` : 'No seats selected'}</p>
                <strong className="checkout__total">{money(total)}</strong>
              </div>
              <button className="btn btn--primary" disabled={booking || user?.role === 'admin'} onClick={handleBook}>
                {booking ? 'Booking...' : user ? 'Confirm booking' : 'Login to book'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
