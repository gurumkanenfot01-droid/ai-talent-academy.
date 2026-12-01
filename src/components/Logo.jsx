// AI Talent Academy logo: a bold white "A" (Academy) with a gold AI spark in its heart, on a royal-violet tile.
import { useId } from "react";

export default function LogoMark({ size = 20 }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5B34FF" /><stop offset="1" stopColor="#2A0FA8" />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="25" y1="36" x2="39" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE27A" /><stop offset="1" stopColor="#FF9F43" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#a${id})`} />
      <path d="M12.5 52 27 13.5h10L51.5 52h-9.2L32 22.5 21.7 52z" fill="#fff" />
      <path d="M32 34.5c.9 4.4 2.6 6.1 7 7-4.4.9-6.1 2.6-7 7-.9-4.4-2.6-6.1-7-7 4.4-.9 6.1-2.6 7-7z" fill={`url(#s${id})`} />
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
