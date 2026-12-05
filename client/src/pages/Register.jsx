import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getError } from '../utils';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth__card card" onSubmit={handleSubmit} noValidate>
        <h1>Create your account</h1>
        <p className="muted">Sign up to start booking events.</p>
        {error && <div className="alert alert--error">{error}</div>}
        <label>Full name<input name="name" value={form.name} onChange={handleChange} placeholder="Your name" /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" /></label>
        <label>Confirm password<input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Repeat password" /></label>
        <button className="btn btn--primary btn--block" disabled={loading}>{loading ? 'Creating account...' : 'Sign up'}</button>
        <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
