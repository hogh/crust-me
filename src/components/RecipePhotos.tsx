import { useId, useState, type ChangeEvent } from "react";
import { photoUrl } from "../lib/api";
import { useStore } from "../store/Store";

type Props = {
  breadId: string;
  hasCrustImage?: boolean;
  hasCrumbImage?: boolean;
  updatedAt: string;
};

function PhotoSlot({
  breadId,
  kind,
  hasImage,
  updatedAt,
}: {
  breadId: string;
  kind: "crust" | "crumb";
  hasImage?: boolean;
  updatedAt: string;
}) {
  const inputId = useId();
  const { uploadBreadPhoto, clearBreadPhoto, saving } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const label = kind === "crust" ? "Crust" : "Crumb";

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await uploadBreadPhoto(breadId, kind, file);
    } catch {
      setError("Could not upload that photo.");
    } finally {
      setBusy(false);
    }
  }

  async function onClear() {
    setBusy(true);
    setError(null);
    try {
      await clearBreadPhoto(breadId, kind);
    } catch {
      setError("Could not remove that photo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="photo-slot">
      <div className="photo-slot-head">
        <strong>{label}</strong>
        <div className="stack-actions" style={{ margin: 0 }}>
          <label className="btn btn-sm btn-ghost" htmlFor={inputId}>
            {hasImage ? "Replace" : "Upload"}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            capture="environment"
            hidden
            onChange={onPick}
            disabled={busy || saving}
          />
          {hasImage ? (
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={onClear}
              disabled={busy || saving}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hasImage ? (
        <img
          className="photo-frame"
          src={photoUrl(breadId, kind, updatedAt)}
          alt={`${label} photo`}
        />
      ) : (
        <div className="photo-empty">No {label.toLowerCase()} photo yet.</div>
      )}
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}

export function RecipePhotos({ breadId, hasCrustImage, hasCrumbImage, updatedAt }: Props) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>Crust & crumb</h2>
      </div>
      <p className="muted" style={{ marginTop: 0 }}>
        Upload a crust and a crumb shot for this recipe. They sync across your devices.
      </p>
      <div className="photo-grid">
        <PhotoSlot
          breadId={breadId}
          kind="crust"
          hasImage={hasCrustImage}
          updatedAt={updatedAt}
        />
        <PhotoSlot
          breadId={breadId}
          kind="crumb"
          hasImage={hasCrumbImage}
          updatedAt={updatedAt}
        />
      </div>
    </section>
  );
}
