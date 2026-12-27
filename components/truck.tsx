/** A truck seen from above. It sits inside the button, takes the envelope in, drives, and makes way for a tick. globals.css moves the parts. */
export function Truck() {
  return (
    <svg aria-hidden viewBox="0 6 140 36" className="truck-scene absolute top-1.5 right-1.5 h-9 w-35 rounded-[0.3125rem]">
      <g className="truck-road" stroke="var(--ivory)">
        <path d="M0 6h140v36H0z" fill="var(--black)" stroke="none" />
        <path d="M0 8.5H140M0 39.5H140" strokeOpacity="0.35" />
        <path className="truck-lines" d="M0 24H176" strokeWidth="2" strokeDasharray="12 10" />
      </g>
      <g className="truck-body">
        <path d="M34 15.5h52v17H34z" fill="var(--black)" />
        <g className="truck-envelope">
          <rect x="36" y="17.5" width="19" height="13" rx="1.5" fill="var(--ivory)" />
          <path d="m37 19 8.5 6 8.5-6" fill="none" stroke="var(--black)" strokeWidth="1.4" />
        </g>
        <path d="M88 11h4v3h-4zM88 34h4v3h-4z" fill="var(--ivory)" />
        <rect x="83" y="13.5" width="20" height="21" rx="5" fill="var(--green-on-black)" />
        <path d="M92 16.5q5 7.5 0 15l4 1.5q5-9 0-18z" fill="var(--black)" />
        <rect x="42" y="12" width="40" height="24" rx="1.5" fill="var(--ivory)" />
        <path d="M52 12v24M62 12v24M72 12v24" stroke="var(--black)" strokeOpacity="0.16" />
        <path className="truck-door" d="M42 12.8v11" stroke="var(--ivory)" strokeWidth="1.8" />
        <path className="truck-door truck-door-far" d="M42 35.2v-11" stroke="var(--ivory)" strokeWidth="1.8" />
      </g>
      <path
        className="truck-tick"
        d="m60 24.5 7 7L81 17"
        pathLength="1"
        fill="none"
        stroke="var(--accent-on-ink)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
