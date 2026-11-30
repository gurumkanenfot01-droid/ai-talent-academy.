// AI Talent Academy logo: a vibrant gradient tile with an "A" whose crossbar is a small neural link,
// crowned by a spark (the AI), so the mark reads as both a letter and a learning network.
import { useId } from "react";

export default function LogoMark({ size = 20, tile = true }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="6" y1="4" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6D4AFF" />
          <stop offset=".55" stopColor="#D946EF" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
        <radialGradient id={`h${id}`} cx="18" cy="10" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`s${id}`} x1="44" y1="6" x2="56" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF7C2" />
          <stop offset="1" stopColor="#FFD24A" />
        </linearGradient>
      </defs>
      {tile && <>
        <rect width="64" height="64" rx="18" fill={`url(#g${id})`} />
        <rect width="64" height="64" rx="18" fill={`url(#h${id})`} />
        <rect x=".75" y=".75" width="62.5" height="62.5" rx="17.25" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
      </>}
      {/* the A */}
      <path d="M16.5 50 30 17.5q2-4.5 4 0L47.5 50" fill="none" stroke={tile ? "#fff" : `url(#g${id})`} strokeWidth="6.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* neural crossbar: three linked nodes, the outer two are joints on the legs */}
      <path d="M20.9 39.5h22.2" stroke={tile ? "#fff" : `url(#g${id})`} strokeWidth="3.2" strokeLinecap="round" />
      {[[20.9, "#6D4AFF"], [32, "#D946EF"], [43.1, "#FF8A3D"]].map(([x, c]) => (
        <g key={x}><circle cx={x} cy="39.5" r={x === 32 ? 4.4 : 5.4} fill="#fff" stroke={tile ? "none" : c} strokeWidth="2" /><circle cx={x} cy="39.5" r={x === 32 ? 1.9 : 2.4} fill={c} /></g>
      ))}
      {/* spark */}
      <path d="M50 7.5c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7z" fill={`url(#s${id})`} stroke={tile ? "none" : "#F59E0B"} strokeWidth=".8" />
    </svg>
  );
}

// Full lock-up: mark + wordmark, for certificates, profile pages and the About page.
export function LogoLockup({ size = 44, sub = "Academy" }) {
  return (
    <span className="logo-lockup">
      <LogoMark size={size} />
      <span className="logo-lockup-text"><b>AI Talent</b><i>{sub}</i></span>
    </span>
  );
}
