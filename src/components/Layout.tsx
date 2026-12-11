import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../store/Auth";
import { useStore } from "../store/Store";

export function Layout() {
  const { me, logout } = useAuth();
  const { saving } = useStore();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Crust Me library">
          <span className="brand-mark">
            Crust <span>Me</span>
          </span>
        </Link>
        <nav className="nav-actions">
          {saving ? <span className="muted save-pill">Saving…</span> : null}
          {me && "name" in me ? (
            <span className="muted save-pill">{me.name}</span>
          ) : null}
          <Link className="btn btn-ghost btn-sm" to="/">
            Library
          </Link>
          <Link className="btn btn-primary btn-sm" to="/breads/new">
            New bread
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void logout()}>
            Sign out
          </button>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
