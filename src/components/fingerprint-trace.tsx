const ridges = [
  "M6 25v-1a18 18 0 0 1 34.8-6.5",
  "M42 23.4c.2 5-.4 10-1.9 14.6",
  "M8 35c1.4-3.3 2-7.4 2-11a14 14 0 0 1 28 0c.1 5.2-.6 10.6-2.1 15",
  "M12.5 39c1.5-4.2 2.2-9.6 2.2-15a9.3 9.3 0 0 1 18.6 0c0 6-.8 12.2-2.5 17.1",
  "M17.5 42c1.4-4.4 2-10.5 2-17.5a4.5 4.5 0 0 1 9 0c0 6.7-1.3 13.3-2.8 18",
  "M22 43c1.3-4.2 2-10.5 2-15.9",
];

export function FingerprintTrace() {
  return (
    <svg className="engineering-fingerprint" width="42" height="42" viewBox="0 0 48 48"
      fill="none" strokeLinecap="round" aria-hidden="true" focusable="false">
      <g className="engineering-ridge-base" stroke="currentColor" strokeWidth="1.7">
        {ridges.map((ridge) => <path key={ridge} d={ridge} />)}
      </g>
      <g className="engineering-ridge-signal" stroke="currentColor" strokeWidth="2">
        {ridges.map((ridge) => <path key={ridge} d={ridge} pathLength="100" />)}
      </g>
    </svg>
  );
}
