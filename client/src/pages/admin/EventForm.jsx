import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api';
import { CATEGORIES, getError, toLocalInput } from '../../utils';

const empty = { title: '', description: '', category: 'Movie', city: '', venue: '', date: '', price: '', totalSeats: '', image: '' };

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/events/${id}`)
      .then(({ data }) => setForm({ ...data, date: toLocalInput(data.date) }))
      .catch((e) => setError(getError(e)));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.title.trim()) return 'Title is required';
    if (!form.description.trim()) return 'Description is required';
    if (!form.city.trim() || !form.venue.trim()) return 'City and venue are required';
    if (!form.date) return 'Date and time are required';
    if (form.price === '' || Number(form.price) < 0) return 'Price must be 0 or more';
    const seats = Number(form.totalSeats);
    if (!Number.isInteger(seats) || seats < 10 || seats > 250) return 'Total seats must be a whole number from 10 to 250';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setSaving(true);
    const payload = { ...form, date: new Date(form.date).toISOString(), price: Number(form.price), totalSeats: Number(form.totalSeats) };
    try {
      if (isEdit) await api.put(`/events/${id}`, payload);
      else await api.post('/events', payload);
      navigate('/admin/events');
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="admin__title">{isEdit ? 'Edit event' : 'Add new event'}</h1>
      <form className="admin-form card" onSubmit={handleSubmit} noValidate>
        {error && <div className="alert alert--error">{error}</div>}
        <div className="form-grid">
          <label className="span-2">Title<input name="title" value={form.title} onChange={handleChange} maxLength="100" /></label>
          <label>Category
            <select name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Date &amp; time<input type="datetime-local" name="date" value={form.date} onChange={handleChange} /></label>
          <label>City<input name="city" value={form.city} onChange={handleChange} /></label>
          <label>Venue<input name="venue" value={form.venue} onChange={handleChange} /></label>
          <label>Ticket price (₹)<input type="number" min="0" name="price" value={form.price} onChange={handleChange} /></label>
          <label>Total seats (10-250)<input type="number" min="10" max="250" name="totalSeats" value={form.totalSeats} onChange={handleChange} /></label>
          <label className="span-2">Image URL (optional)<input name="image" value={form.image} onChange={handleChange} placeholder="https://..." /></label>
          <label className="span-2">Description<textarea rows="4" name="description" value={form.description} onChange={handleChange} maxLength="1000" /></label>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn--outline" onClick={() => navigate('/admin/events')}>Cancel</button>
          <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}</button>
        </div>
      </form>
    </>
  );
}
