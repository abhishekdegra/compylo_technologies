/* eslint-disable @next/next/no-img-element */
export default function RouteLoading() {
  return (
    <div className="route-loading" role="status">
      <span className="sr-only">Loading page</span>
      <div className="route-loading-inner" aria-hidden="true">
        <div className="route-loading-stage">
          <span className="route-loading-ring route-loading-ring-outer" />
          <span className="route-loading-ring route-loading-ring-inner" />
          <span className="route-loading-core">
            <img src="/brand/compylo-mark.svg" alt="" width={48} height={44} />
          </span>
        </div>
        <span className="route-loading-track" />
      </div>
    </div>
  );
}
