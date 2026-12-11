import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../store/Auth";
import { useStore } from "../store/Store";

export function RequireAuth() {
  const { loading, me } = useAuth();
  const { ready, error } = useStore();

  if (loading || (me?.authenticated && !ready)) {
    return (
      <div className="app-shell">
        <p className="muted">Loading your library…</p>
      </div>
    );
  }

  if (!me?.authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="panel">
          <p>Could not load recipes from the server.</p>
          <p className="muted">{error}</p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
