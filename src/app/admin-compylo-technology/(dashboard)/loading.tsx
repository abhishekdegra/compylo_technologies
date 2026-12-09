import { LoaderCircle } from "lucide-react";

export default function AdminDashboardLoading() {
  return (
    <div className="admin-content" role="status" aria-label="Loading admin view">
      <div className="admin-loading">
        <LoaderCircle className="spin" size={18} aria-hidden="true" />
        <span>Loading workspace…</span>
      </div>
    </div>
  );
}

