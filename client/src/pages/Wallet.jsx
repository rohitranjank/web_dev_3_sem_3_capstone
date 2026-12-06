import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate, getError, money } from '../utils';

const QUICK = [500, 1000, 2000, 5000];

export default function Wallet() {
  const { state } = useLocation();
  const { setWallet } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState(state?.suggested ? String(Math.ceil(state.suggested)) : '');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () =>
    api.get('/wallet')
      .then(({ data }) => { setBalance(data.balance); setWallet(data.balance); setTransactions(data.transactions); })
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isInteger(value) || value < 10 || value > 50000) return setError('Enter a whole amount between ₹10 and ₹50,000');
    setAdding(true);
    setError('');
    try {
      await api.post('/wallet/add', { amount: value });
      setSuccess(`${money(value)} added to your wallet.`);
      setAmount('');
      load();
    } catch (err) {
      setError(getError(err));
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="page-title">My Wallet</h1>
      <div className="wallet-layout">
        <div>
          <div className="wallet-card">
            <p>Available balance</p>
            <strong>{money(balance)}</strong>
          </div>

          <form className="card pay-card" onSubmit={handleAdd} noValidate>
            <h2>Add money</h2>
            {error && <div className="alert alert--error">{error}</div>}
            {success && <div className="alert alert--success">{success}</div>}
            <label>Amount (₹)
              <input type="number" min="10" max="50000" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount" />
            </label>
            <div className="quick">
              {QUICK.map((q) => <button type="button" key={q} className="chip" onClick={() => setAmount(String(q))}>+{money(q)}</button>)}
            </div>
            <button className="btn btn--primary btn--block" disabled={adding}>{adding ? 'Adding...' : 'Add to wallet'}</button>
            <p className="muted center note">Demo wallet: no real payment is charged.</p>
            {state?.from && (
              <Link to={state.from} state={{ seats: state.seats }} className="btn btn--outline btn--block continue">Continue to payment</Link>
            )}
          </form>
        </div>

        <div className="card pay-card">
          <h2>Transaction history</h2>
          {loading ? <p className="muted">Loading...</p> : transactions.length === 0 ? (
            <p className="muted">No transactions yet. Add money to get started.</p>
          ) : (
            <ul className="txn-list">
              {transactions.map((t) => (
                <li key={t._id}>
                  <div>
                    <strong>{t.description}</strong>
                    <p className="muted">{formatDate(t.createdAt)} · Balance {money(t.balanceAfter)}</p>
                  </div>
                  <span className={t.type === 'credit' ? 'txn-credit' : 'txn-debit'}>{t.type === 'credit' ? '+' : '-'}{money(t.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
