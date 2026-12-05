import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UserLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };

  return (
    <div className="site">
      <header className="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="logo" onClick={close}>book<span>my</span>show</Link>
          <button className="navbar__toggle" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
            <span /><span /><span />
          </button>
          <nav className={`navbar__links ${open ? 'is-open' : ''}`}>
            <NavLink to="/" end onClick={close}>Explore</NavLink>
            {user?.role === 'user' && <NavLink to="/my-bookings" onClick={close}>My Bookings</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin Panel</NavLink>}
            {user ? (
              <>
                <span className="navbar__user">Hi, {user.name.split(' ')[0]}</span>
                <button className="btn btn--outline btn--sm" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={close}>Login</NavLink>
                <Link to="/register" className="btn btn--primary btn--sm" onClick={close}>Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="site__main"><Outlet /></main>

      <footer className="footer">
        <div className="container">© {new Date().getFullYear()} BookMyShow. Capstone project - Full Stack Development.</div>
      </footer>
    </div>
  );
}
