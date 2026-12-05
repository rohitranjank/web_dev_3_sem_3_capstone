import { useEffect, useState } from 'react';
import api from '../api';
import EventCard from '../components/EventCard';
import { CATEGORIES, getError } from '../utils';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [cities, setCities] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/events/cities').then((res) => setCities(res.data)).catch(() => {});
  }, []);

  // Re-fetch whenever a filter changes (search is debounced by 300ms)
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/events', { params: { search, category, city } });
        setEvents(data);
        setError('');
      } catch (err) {
        setError(getError(err));
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category, city]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Book tickets for movies, concerts and live events</h1>
          <p>Pick your seats and get confirmed in seconds.</p>
          <div className="search-bar">
            <input type="search" placeholder="Search events or venues" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
              <option value="">All cities</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="chips">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} className={`chip ${category === c ? 'is-active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>

        {error && <div className="alert alert--error">{error}</div>}
        {loading ? (
          <p className="muted center">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="empty"><h3>No events found</h3><p>Try a different search, category or city.</p></div>
        ) : (
          <div className="grid">{events.map((e) => <EventCard key={e._id} event={e} />)}</div>
        )}
      </section>
    </>
  );
}
