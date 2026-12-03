import { CheckCircle2, CircleAlert } from "lucide-react";

export function BrandSpinner({ label = "Loading", small = false }: { label?: string; small?: boolean }) {
  return (
    <span className={`comp-spinner-wrap${small ? " comp-spinner-sm" : ""}`} aria-hidden="true">
      <progress className="comp-spinner" aria-label={label} />
      <span className="comp-spinner-dot" />
    </span>
  );
}

export function FormSubmittingPanel({ label, detail }: { label: string; detail?: string }) {
  return (
    <div className="comp-submitting-panel" role="status" aria-live="polite">
      <div className="comp-submitting-head">
        <BrandSpinner label={label} />
        <div>
          <strong>{label}</strong>
          {detail && <small>{detail}</small>}
        </div>
      </div>
      <progress className="route-loading-progress comp-submit-progress" aria-label={label} />
    </div>
  );
}

export function FormResultBanner({ type, message }: { type: "success" | "error"; message: string }) {
  return (
    <div
      className={`form-message ${type} comp-result-banner`}
      role={type === "success" ? "status" : "alert"}
    >
      {type === "success"
        ? <CheckCircle2 size={18} aria-hidden="true" />
        : <CircleAlert size={18} aria-hidden="true" />}
      <span>{message}</span>
    </div>
  );
}
