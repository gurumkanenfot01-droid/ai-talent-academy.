// AI Talent Academy logo: a glowing "talent" planet with an orbit ring and a teal moon, on a deep-indigo tile.
import { useId } from "react";

export default function LogoMark({ size = 20 }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1E1B4B" /><stop offset="1" stopColor="#3B1F8F" />
        </linearGradient>
        <radialGradient id={`p${id}`} cx="27" cy="27" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD58A" /><stop offset=".6" stopColor="#FF7A59" /><stop offset="1" stopColor="#E0357B" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#d${id})`} />
      <circle cx="32" cy="32" r="12" fill={`url(#p${id})`} />
      <ellipse cx="32" cy="32" rx="23" ry="8.5" fill="none" stroke="#fff" strokeWidth="2.6" transform="rotate(-28 32 32)" strokeDasharray="62 9" />
      <circle cx="51.5" cy="21.6" r="3.4" fill="#5EEAD4" />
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
