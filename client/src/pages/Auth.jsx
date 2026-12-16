import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export function Login() {
  const { login } = useAuth();
  const [q] = useSearchParams();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState(
    q.get('expired') ? 'Your session has expired please log in again' : ''
  );
  const [req, setReq] = useState({});

  // Validates required fields before submitting credentials to AuthProvider
  const submit = async (e) => {
    e.preventDefault();
    const missing = { email: !f.email.trim(), password: !f.password };
    setReq(missing);
    if (missing.email || missing.password) {
      setErr('');
      return;
    }
    try {
      await login(f.email, f.password);
    } catch (x) {
      setErr(x.message);
    }
  };

  return (
    <div className="login">
      <div className="card">
        <h1>Welcome back</h1>
        <p className="muted">Enter your credentials to access your dashboard.</p>

        <form onSubmit={submit} noValidate>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            value={f.email}
            onChange={(e) => setF({ ...f, email: e.target.value })}
            autoComplete="username"
          />
          {req.email && <p className="muted">! This is a required field</p>}

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            value={f.password}
            onChange={(e) => setF({ ...f, password: e.target.value })}
            autoComplete="current-password"
          />
          {req.password && <p className="muted">! This is a required field</p>}
            
          {err && <p>{err}</p>}
          
          <p> <br />
            <button type="submit" className="btn">
              Sign in
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}