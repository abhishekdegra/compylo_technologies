/* eslint-disable @next/next/no-img-element */
export default function RouteLoading() {
  return (
    <section className="route-loading" role="status" aria-live="polite" aria-label="Loading page">
      <div className="route-loading-backdrop" aria-hidden="true" />
      <div className="shell route-loading-inner">
        <div className="route-loading-stage" aria-hidden="true">
          <span className="route-loading-ring route-loading-ring-outer" />
          <span className="route-loading-ring route-loading-ring-inner" />
          <span className="route-loading-core">
            <img src="/brand/compylo-mark.svg" alt="" width={34} height={31} />
          </span>
        </div>
        <div className="route-loading-copy">
          <span className="route-loading-kicker">Compylo</span>
          <span className="route-loading-label">Loading next view…</span>
        </div>
        <progress className="route-loading-progress" aria-label="Page loading progress" />
      </div>
    </section>
  );
}
