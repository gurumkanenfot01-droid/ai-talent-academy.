// Ms Ada, the lesson presenter: an illustrated teacher whose mouth follows the voice (CSS var --mouth 0..1),
// who blinks, raises her brows while talking and points at the whiteboard.
export default function Teacher({ size = 170 }) {
  return (
    <svg className="tchr" width={size} height={size * 1.3} viewBox="0 0 200 260" aria-hidden="true">
      <defs>
        <linearGradient id="tchr-blazer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B34FF" /><stop offset="1" stopColor="#3A1CB0" /></linearGradient>
        <linearGradient id="tchr-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9A6037" /><stop offset="1" stopColor="#7F4A28" /></linearGradient>
      </defs>
      {/* pointing arm (behind the body) */}
      <g className="tchr-arm">
        <path d="M150 168 C 172 150, 186 128, 196 104" stroke="url(#tchr-blazer)" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="197" cy="100" r="9" fill="url(#tchr-skin)" />
        <path d="M199 93 l9 -10" stroke="#7F4A28" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* body */}
      <path d="M40 260 C 40 200, 60 178, 100 172 C 140 178, 160 200, 160 260 Z" fill="url(#tchr-blazer)" />
      <path d="M84 176 L100 214 L116 176 Z" fill="#F8FAFC" />
      <path d="M92 178 L100 196 L108 178" fill="#E2E8F0" />
      <path d="M78 178 L100 232 L88 178 Z M122 178 L100 232 L112 178 Z" fill="#2A118A" opacity=".55" />
      <circle cx="132" cy="206" r="5" fill="#FBBF24" />
      {/* neck */}
      <rect x="88" y="150" width="24" height="30" rx="10" fill="url(#tchr-skin)" />
      {/* hair back (puff) */}
      <ellipse cx="100" cy="58" rx="58" ry="50" fill="#1C120B" />
      <circle cx="100" cy="18" r="24" fill="#1C120B" />
      <circle cx="100" cy="30" r="9" fill="#F59E0B" />
      {/* ears + earrings */}
      <ellipse cx="54" cy="104" rx="8" ry="12" fill="#7F4A28" />
      <ellipse cx="146" cy="104" rx="8" ry="12" fill="#7F4A28" />
      <circle cx="54" cy="120" r="4" fill="#FBBF24" /><circle cx="146" cy="120" r="4" fill="#FBBF24" />
      {/* face */}
      <ellipse cx="100" cy="100" rx="45" ry="54" fill="url(#tchr-skin)" />
      <path d="M56 78 C 64 46, 136 46, 144 78 C 128 62, 72 62, 56 78 Z" fill="#1C120B" />
      {/* brows */}
      <g className="tchr-brows" stroke="#1C120B" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M70 82 Q 80 76 90 80" /><path d="M110 80 Q 120 76 130 82" />
      </g>
      {/* eyes */}
      <g className="tchr-eyes">
        <ellipse cx="80" cy="96" rx="9" ry="7" fill="#fff" /><ellipse cx="120" cy="96" rx="9" ry="7" fill="#fff" />
        <circle cx="81" cy="96" r="4.6" fill="#2B1A10" /><circle cx="121" cy="96" r="4.6" fill="#2B1A10" />
        <circle cx="82.5" cy="94.5" r="1.4" fill="#fff" /><circle cx="122.5" cy="94.5" r="1.4" fill="#fff" />
      </g>
      <g className="tchr-lids" fill="url(#tchr-skin)"><rect x="70" y="88" width="20" height="16" /><rect x="110" y="88" width="20" height="16" /></g>
      {/* nose + cheeks */}
      <path d="M95 117 Q 100 121 105 117" stroke="#5E3519" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M99 102 Q 97 110 96 114" stroke="#6B3C1E" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
      <ellipse cx="72" cy="116" rx="8" ry="5" fill="#E07A5F" opacity=".35" /><ellipse cx="128" cy="116" rx="8" ry="5" fill="#E07A5F" opacity=".35" />
      {/* mouth: lips + an opening that grows with the voice */}
      <g className="tchr-mouth">
        <path d="M84 132 Q 100 140 116 132" stroke="#8E2C3C" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <ellipse className="tchr-open" cx="100" cy="136" rx="11" ry="8" fill="#4A0F1C" />
        <ellipse className="tchr-tongue" cx="100" cy="140" rx="6" ry="3" fill="#E36A7B" />
      </g>
    </svg>
  );
}
