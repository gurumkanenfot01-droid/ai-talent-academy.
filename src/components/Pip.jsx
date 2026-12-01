// Pip: the course's friendly robot guide (an original character).
// mood: happy | think | wow | oops | point
export function PipFigure({ x = 0, y = 0, s = 1, mood = "happy", flip = false }) {
  const mouth = {
    happy: "M-12 14 Q0 24 12 14",
    point: "M-12 14 Q0 24 12 14",
    think: "M-8 17 L8 15",
    wow: "M-5 15 a5 6 0 1 0 10 0 a5 6 0 1 0 -10 0",
    oops: "M-12 20 Q0 10 12 20",
  }[mood];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* antenna */}
      <line x1="0" y1="-44" x2="0" y2="-30" stroke="#0B2545" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="-48" r="6" fill="#F2603F" />
      {/* head */}
      <rect x="-30" y="-32" width="60" height="50" rx="16" fill="#0E8C83" stroke="#0B2545" strokeWidth="3" />
      <rect x="-22" y="-24" width="44" height="34" rx="11" fill="#E9FFFB" />
      {/* eyes */}
      {mood === "think" ? (
        <>
          <path d="M-14 -10 h8" stroke="#0B2545" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="10" cy="-10" r="4.5" fill="#0B2545" />
        </>
      ) : (
        <>
          <circle cx="-10" cy="-10" r={mood === "wow" ? 6 : 4.5} fill="#0B2545" />
          <circle cx="10" cy="-10" r={mood === "wow" ? 6 : 4.5} fill="#0B2545" />
          <circle cx="-8.5" cy="-12" r="1.5" fill="#fff" />
          <circle cx="11.5" cy="-12" r="1.5" fill="#fff" />
        </>
      )}
      {/* cheeks + mouth */}
      <circle cx="-17" cy="4" r="3" fill="#FFB4A2" opacity=".8" />
      <circle cx="17" cy="4" r="3" fill="#FFB4A2" opacity=".8" />
      <path className="pip-mouth" d={mouth} transform="translate(0 -10)" fill={mood === "wow" ? "#0B2545" : "none"} stroke="#0B2545" strokeWidth="3" strokeLinecap="round" />
      <ellipse className="pip-mouth-open" cx="0" cy="7" rx="7" ry="6" fill="#0B2545" />
      {/* body */}
      <rect x="-20" y="20" width="40" height="30" rx="10" fill="#0E8C83" stroke="#0B2545" strokeWidth="3" />
      <circle cx="0" cy="35" r="6" fill="#FFD166" stroke="#0B2545" strokeWidth="2" />
      {/* arms */}
      {mood === "point" ? (
        <path d="M20 28 L42 14" stroke="#0B2545" strokeWidth="4" strokeLinecap="round" />
      ) : mood === "oops" ? (
        <path d="M20 28 L30 10 M-20 28 L-30 10" stroke="#0B2545" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M20 28 L32 40" stroke="#0B2545" strokeWidth="4" strokeLinecap="round" />
      )}
      {mood !== "oops" && <path d="M-20 28 L-32 40" stroke="#0B2545" strokeWidth="4" strokeLinecap="round" />}
      {/* feet */}
      <rect x="-16" y="50" width="12" height="7" rx="3" fill="#0B2545" />
      <rect x="4" y="50" width="12" height="7" rx="3" fill="#0B2545" />
    </g>
  );
}

// A standalone Pip for HTML layouts.
export default function Pip({ size = 72, mood = "happy" }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="-50 -60 100 120" aria-hidden="true" className="pip">
      <PipFigure mood={mood} />
    </svg>
  );
}
