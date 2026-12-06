export const CATEGORIES = ['Movie', 'Concert', 'Sports', 'Comedy', 'Theatre', 'Workshop'];
export const SEATS_PER_ROW = 10;
export const MAX_SEATS_PER_BOOKING = 6;

// A1..A10, B1..B10 ...  (must match server/utils/seats.js)
export const buildSeats = (total) =>
  Array.from({ length: total }, (_, i) => `${String.fromCharCode(65 + Math.floor(i / SEATS_PER_ROW))}${(i % SEATS_PER_ROW) + 1}`);

export const formatDate = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

// ISO date -> value for <input type="datetime-local">
export const toLocalInput = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};

export const getError = (e) => e.response?.data?.message || 'Something went wrong. Please try again.';

export const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;
