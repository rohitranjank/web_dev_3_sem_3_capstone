// Seats are labelled A1..A10, B1..B10 ... (10 seats per row, max 25 rows)
const MAX_SEATS = 250;

const isValidSeat = (label, total) => {
  const m = /^([A-Z])(\d{1,2})$/.exec(label);
  if (!m) return false;
  const row = m[1].charCodeAt(0) - 65;
  const num = Number(m[2]);
  return num >= 1 && num <= 10 && row * 10 + num <= total;
};

module.exports = { MAX_SEATS, isValidSeat };
