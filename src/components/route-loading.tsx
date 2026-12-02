export default function RouteLoading() {
  return (
    <section className="route-loading" role="status">
      <div className="shell route-loading-inner">
        <span className="route-loading-label">Loading page</span>
        <span className="route-loading-track" aria-hidden="true"><span /></span>
      </div>
    </section>
  );
}
