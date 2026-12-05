import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin">
      <aside className={`admin__sidebar ${open ? 'is-open' : ''}`}>
        <div className="admin__brand">book<span>my</span>show <small>Admin</small></div>
        <nav>
          <NavLink to="/admin" end onClick={close}>Dashboard</NavLink>
          <NavLink to="/admin/events" onClick={close}>Manage Events</NavLink>
          <NavLink to="/admin/events/new" onClick={close}>Add Event</NavLink>
          <NavLink to="/" onClick={close}>View Website</NavLink>
        </nav>
        <div className="admin__profile">
          <div><strong>{user?.name}</strong><p>{user?.email}</p></div>
          <button className="btn btn--outline btn--sm" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      {open && <div className="admin__overlay" onClick={close} />}

      <div className="admin__content">
        <div className="admin__topbar">
          <button className="admin__menu" aria-label="Open menu" onClick={() => setOpen(true)}>☰</button>
          <span>Organizer Panel</span>
        </div>
        <div className="admin__page"><Outlet /></div>
      </div>
    </div>
  );
}
