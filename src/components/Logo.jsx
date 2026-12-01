// AI Talent Academy logo: a graduation cap drawn as a circuit (lines + hollow nodes) inside a double-line
// rounded frame, on a royal-violet tile. Learning + AI in one line-art mark.
import { useId } from "react";

export default function LogoMark({ size = 20, tile = true }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5230E6" /><stop offset="1" stopColor="#241066" />
        </linearGradient>
        <mask id={`m${id}`}><rect width="100" height="100" fill="#fff" /><circle cx="50" cy="30" r="1.6" fill="#000" /><circle cx="23" cy="42" r="1.6" fill="#000" /><circle cx="50" cy="54" r="1.6" fill="#000" /><circle cx="77" cy="60" r="1.7" fill="#000" /><circle cx="50" cy="42" r="1.2" fill="#000" /></mask>
      </defs>
      {tile && <rect width="100" height="100" rx="24" fill={`url(#t${id})`} />}
      <g mask={`url(#m${id})`} fill="none" stroke={tile ? "#fff" : "currentColor"} strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="82" height="82" rx="22" strokeWidth="4.5" /><rect x="16" y="16" width="68" height="68" rx="16" strokeWidth="1.6" opacity=".7" /><path d="M50 30 77 42 50 54 23 42z" strokeWidth="3.6" /><path d="M33 49.5V61q17 9.5 34 0V49.5" strokeWidth="3.6" /><path d="M77 42v17" strokeWidth="2.6" /><path d="M50 30v12" strokeWidth="2.2" opacity=".85" /><circle cx="50" cy="30" r="4.2" fill={tile ? "#fff" : "currentColor"} stroke="none" /><circle cx="23" cy="42" r="4.2" fill={tile ? "#fff" : "currentColor"} stroke="none" /><circle cx="50" cy="54" r="4.2" fill={tile ? "#fff" : "currentColor"} stroke="none" /><circle cx="77" cy="60" r="4.4" fill={tile ? "#fff" : "currentColor"} stroke="none" /><circle cx="50" cy="42" r="3.4" fill={tile ? "#fff" : "currentColor"} stroke="none" />
      </g>
    </svg>
  );
}

export function LogoLockup({ size = 44, sub = "Academy" }) {
  return (
    <span className="logo-lockup">
      <LogoMark size={size} />
      <span className="logo-lockup-text"><b>AI Talent</b><i>{sub}</i></span>
    </span>
  );
}
