import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../store/Auth";

export function Login() {
  const { me, loading, login } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!loading && me?.authenticated) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(password);
    } catch {
      setError("Wrong password. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell login-shell">
      <div className="login-panel panel">
        <p className="brand-mark" style={{ margin: "0 0 0.75rem" }}>
          Crust <span>Me</span>
        </p>
        <h1 className="page-title" style={{ fontSize: "2rem" }}>
          Sign in
        </h1>
        <p className="page-lead">
          Shared baker login keeps recipes private across your devices.
        </p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="btn btn-primary" disabled={busy || loading}>
            {busy ? "Signing in…" : "Enter library"}
          </button>
        </form>
      </div>
    </div>
  );
}
