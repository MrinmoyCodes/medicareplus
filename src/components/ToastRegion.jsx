import React from "react";
import { useStore } from "../context/StoreContext";

export default function ToastRegion() {
  const { toasts } = useStore();
  return (
    <div className="toast-region" id="toastContainer" role="status" aria-live="polite" aria-atomic="true">
      {toasts.map((t) => (
        <div key={t.id} className="toast">{t.message}</div>
      ))}
    </div>
  );
}
