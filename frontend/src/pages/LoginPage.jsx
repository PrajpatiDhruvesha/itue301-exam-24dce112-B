
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';

      const body = isRegister
        ? { name, email, password, phone }
        : { email, password };

      const r = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.message || 'Something went wrong');
      }

      if (isRegister) {
        setMessage('Registration successful! Please login.');
        setIsRegister(false);
        setPassword('');
      } else {
        login(d);
        navigate(
          d.customer.role === 'agent' ? '/agent' : '/my-parcels'
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>
        {isRegister ? 'SwiftParcel Registration' : 'SwiftParcel Login'}
      </h1>

      <form onSubmit={submit}>
        {isRegister && (
          <>
            <label>
              Full Name
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </label>
          </>
        )}

        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </label>

        <button disabled={busy}>
          {busy
            ? 'Please wait...'
            : isRegister
              ? 'Register'
              : 'Login'}
        </button>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
      </form>

      <p>
        {isRegister
          ? 'Already have an account? '
          : 'New customer? '}

        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
            setMessage('');
          }}
        >
          {isRegister ? 'Login here' : 'Register here'}
        </button>
      </p>
    </main>
  );
}
