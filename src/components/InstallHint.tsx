import { useEffect, useState } from "react";

function isStandalone(): boolean {
  if (typeof window === "undefined") return true;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const ios = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return media || ios;
}

function isAppleTouchDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function InstallHint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (!isAppleTouchDevice()) return;
    const dismissed = sessionStorage.getItem("crust-me-install-hint") === "1";
    if (!dismissed) setShow(true);
  }, []);

  if (!show) return null;

  return (
    <div className="sample-banner install-hint" role="note">
      <span>
        On iPhone/iPad: Share → <strong>Add to Home Screen</strong> for the full
        Crust Me app experience.
      </span>
      <button
        type="button"
        className="btn btn-sm btn-ghost"
        onClick={() => {
          sessionStorage.setItem("crust-me-install-hint", "1");
          setShow(false);
        }}
      >
        Dismiss
      </button>
    </div>
  );
}
