export default function LogoMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 8 53 20v24L32 56 11 44V20z" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="8" fill="#F2603F" />
    </svg>
  );
}
