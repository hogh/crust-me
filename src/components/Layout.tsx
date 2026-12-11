import { Link, Outlet } from "react-router-dom";

export function Layout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Crust Me home">
          <span className="brand-mark">
            Crust <span>Me</span>
          </span>
          <span className="brand-sub">baker’s lab</span>
        </Link>
        <nav className="nav-actions">
          <Link className="btn btn-ghost btn-sm" to="/">
            Library
          </Link>
          <Link className="btn btn-primary btn-sm" to="/breads/new">
            New bread
          </Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
