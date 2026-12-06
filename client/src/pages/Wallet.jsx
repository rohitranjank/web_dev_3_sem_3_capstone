import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { UPI_RE, formatDate, getError, money } from '../utils';

const QUICK = [500, 1000, 2000, 5000];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Wallet() {
  const { state } = useLocation();
  const { setWallet } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState(state?.suggested ? String(Math.ceil(state.suggested)) : '');
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState('idle'); // idle | processing | success
  const [paid, setPaid] = useState(0);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/wallet')
      .then(({ data }) => { setBalance(data.balance); setWallet(data.balance); setTransactions(data.transactions); })
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    const value = Number(amount);
    if (!Number.isInteger(value) || value < 10 || value > 50000) return setError('Enter a whole amount between ₹10 and ₹50,000');
    if (!UPI_RE.test(upiId.trim())) return setError('Enter a valid UPI ID, for example name@okhdfcbank');

    setPhase('processing'); // loading window opens
    try {
      // keep the loading window visible for at least 2.5s so the payment feels real
      await Promise.all([api.post('/wallet/add', { amount: value, upiId: upiId.trim() }), sleep(2500)]);
      setPaid(value);
      setPhase('success');
      await sleep(1500);
      setAmount('');
      setUpiId('');
      load();
    } catch (err) {
      setError(getError(err));
    } finally {
      setPhase('idle');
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
            <h2>Add money using UPI</h2>
            {error && <div className="alert alert--error">{error}</div>}
            <label>Amount (₹)
              <input type="number" min="10" max="50000" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount" />
            </label>
            <div className="quick">
              {QUICK.map((q) => <button type="button" key={q} className="chip" onClick={() => setAmount(String(q))}>+{money(q)}</button>)}
            </div>
            <label>Your UPI ID
              <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@okhdfcbank" autoCapitalize="none" autoCorrect="off" />
            </label>
            <button className="btn btn--primary btn--block">Add {amount ? money(amount) : 'money'}</button>
            <p className="muted center note">Simulated payment for this project. No real money is charged.</p>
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

      {phase !== 'idle' && (
        <div className="modal" role="dialog" aria-modal="true" aria-live="polite">
          <div className="modal__box">
            {phase === 'processing' ? (
              <>
                <div className="spinner" />
                <h3>Processing payment</h3>
                <p className="muted">Requesting {money(amount)} from {upiId.trim()}</p>
                <p className="muted">Please do not close or refresh this window.</p>
              </>
            ) : (
              <>
                <div className="tick">✓</div>
                <h3>Payment successful</h3>
                <p className="muted">{money(paid)} added to your wallet.</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
