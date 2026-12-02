// Lesson presenters, drawn in a semi-realistic portrait style (shaded skin, almond eyes, real nose and
// two-tone lips). The mouth follows the voice through the CSS var --mouth (0..1); the eyes blink, the brows
// move and the arm points at the board while talking.
//   variant "ada"   → Ms Ada (natural hair, blazer)        voice "a"
//   variant "tunde" → Mr Tunde (short cut, beard, suit)   voice "m"
export const PRESENTERS = [
  { id: "ada", name: "Ms Ada", voice: "a" },
  { id: "tunde", name: "Mr Tunde", voice: "m" },
];

export default function Teacher({ size = 170, variant = "ada" }) {
  const m = variant === "tunde";
  const id = m ? "t" : "a";
  const skin = m ? ["#9C6440", "#7E4B2B", "#5E3519"] : ["#A86E45", "#8A5432", "#673B1F"];
  return (
    <svg className={`tchr ${variant}`} width={size} height={size * 1.3} viewBox="0 0 200 260" aria-hidden="true">
      <defs>
        <radialGradient id={`sk-${id}`} cx="45%" cy="38%" r="70%"><stop offset="0" stopColor={skin[0]} /><stop offset=".65" stopColor={skin[1]} /><stop offset="1" stopColor={skin[2]} /></radialGradient>
        <linearGradient id={`nk-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skin[2]} /><stop offset=".5" stopColor={skin[1]} /></linearGradient>
        <linearGradient id={`jk-${id}`} x1="0" y1="0" x2="0" y2="1">{m ? <><stop offset="0" stopColor="#24324F" /><stop offset="1" stopColor="#141C30" /></> : <><stop offset="0" stopColor="#0F766E" /><stop offset="1" stopColor="#0B4F4A" /></>}</linearGradient>
        <radialGradient id={`ir-${id}`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#6B4226" /><stop offset="1" stopColor="#24140A" /></radialGradient>
        <linearGradient id={`lp-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m ? "#6E3B30" : "#7B2E3A"} /><stop offset="1" stopColor={m ? "#5A2E25" : "#5E1F2B"} /></linearGradient>
      </defs>

      {/* pointing arm, behind the body */}
      <g className="tchr-arm">
        <path d="M156 196 C 170 166, 182 136, 190 108" stroke={`url(#jk-${id})`} strokeWidth="24" strokeLinecap="round" fill="none" />
        <path d="M182 112 C 184 100, 192 96, 197 98 C 201 100, 199 108, 194 112 Z" fill={`url(#sk-${id})`} />
        <path d="M194 100 L 203 86" stroke={skin[1]} strokeWidth="5.5" strokeLinecap="round" />
      </g>

      {/* hair behind the head */}
      {!m && <>
        <path d="M44 104 C 30 60, 60 18, 100 16 C 142 16, 172 58, 156 104 C 150 120, 146 132, 140 140 L 60 140 C 54 132, 50 120, 44 104 Z" fill="#1A0F08" />
        {[[54, 52], [70, 30], [96, 22], [124, 28], [146, 50], [154, 80], [46, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill="#22140A" />)}
      </>}

      {/* neck + shoulders */}
      <path d="M87 146 L 86 178 Q 100 186 114 178 L 113 146 Z" fill={`url(#nk-${id})`} />
      <path d="M20 260 C 22 216, 40 192, 74 184 Q 100 178 126 184 C 160 192, 178 216, 180 260 Z" fill={`url(#jk-${id})`} />
      {m ? <>
        <path d="M86 176 L 100 200 L 114 176 Z" fill="#F1F5F9" />
        <path d="M97 186 L 103 186 L 106 226 L 100 236 L 94 226 Z" fill="#8B1E2F" /><path d="M96 184 L 104 184 L 102 192 L 98 192 Z" fill="#6F1726" />
        <path d="M80 180 L 100 232 L 72 196 Z M120 180 L 100 232 L 128 196 Z" fill="#0B1222" opacity=".55" />
      </> : <>
        <path d="M84 176 Q 100 206 116 176 Z" fill="#F5E6D3" />
        <path d="M78 180 L 100 228 L 70 198 Z M122 180 L 100 228 L 130 198 Z" fill="#053B37" opacity=".55" />
        <path d="M90 180 Q 100 196 110 180" stroke="#E8C9A0" strokeWidth="2" fill="none" />
      </>}

      {/* ears */}
      <path d="M58 98 C 48 96, 48 116, 60 120 Z" fill={skin[1]} /><path d="M142 98 C 152 96, 152 116, 140 120 Z" fill={skin[1]} />
      {!m && <><circle cx="56" cy="122" r="3.2" fill="#E5B64A" /><circle cx="144" cy="122" r="3.2" fill="#E5B64A" /></>}

      {/* head */}
      <path d="M60 92 C 60 50, 140 50, 140 92 C 140 128, 124 152, 100 156 C 76 152, 60 128, 60 92 Z" fill={`url(#sk-${id})`} />
      {/* jaw shadow + cheekbone light */}
      <path d="M66 118 C 72 140, 86 152, 100 154 C 114 152, 128 140, 134 118 C 126 138, 114 146, 100 147 C 86 146, 74 138, 66 118 Z" fill={skin[2]} opacity=".35" />
      <ellipse cx="78" cy="112" rx="9" ry="5" fill="#fff" opacity=".07" /><ellipse cx="122" cy="112" rx="9" ry="5" fill="#fff" opacity=".07" />

      {/* hair on top */}
      {m ? <>
        <path d="M60 88 C 58 52, 82 40, 100 40 C 120 40, 142 52, 140 88 C 136 72, 128 62, 100 60 C 74 62, 64 72, 60 88 Z" fill="#141010" />
        <path d="M66 122 C 70 140, 84 154, 100 155 C 116 154, 130 140, 134 122 C 130 136, 118 146, 100 147 C 82 146, 70 136, 66 122 Z" fill="#1A1210" opacity=".55" />
        <path d="M86 132 Q 100 128 114 132 Q 100 134 86 132 Z" fill="#1A1210" opacity=".7" />
        <path d="M92 150 Q 100 154 108 150 L 106 156 Q 100 158 94 156 Z" fill="#1A1210" opacity=".5" />
      </> : <>
        <path d="M60 90 C 60 58, 80 44, 100 44 C 124 44, 140 58, 140 90 C 132 70, 118 62, 100 62 C 82 62, 68 70, 60 90 Z" fill="#1A0F08" />
        <path d="M70 66 Q 100 54 130 66" stroke="#B4532A" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>}

      {/* brows */}
      <g className="tchr-brows" fill={m ? "#120C0A" : "#1A0F08"}>
        <path d="M70 88 Q 80 82 91 86 L 91 89 Q 80 86 71 91 Z" /><path d="M109 86 Q 120 82 130 88 L 129 91 Q 120 86 109 89 Z" />
      </g>
      {/* eyes */}
      <g className="tchr-eyes">
        <path d="M71 99 Q 81 91 91 99 Q 81 104 71 99 Z" fill="#F4EEE6" /><path d="M109 99 Q 119 91 129 99 Q 119 104 109 99 Z" fill="#F4EEE6" />
        <circle cx="81" cy="98.5" r="4.4" fill={`url(#ir-${id})`} /><circle cx="119" cy="98.5" r="4.4" fill={`url(#ir-${id})`} />
        <circle cx="81" cy="98.5" r="1.9" fill="#0B0604" /><circle cx="119" cy="98.5" r="1.9" fill="#0B0604" />
        <circle cx="82.4" cy="97.2" r="1.1" fill="#fff" opacity=".9" /><circle cx="120.4" cy="97.2" r="1.1" fill="#fff" opacity=".9" />
        <path d="M70 99 Q 81 90 92 98" stroke="#1A0F08" strokeWidth={m ? 1.8 : 2.4} fill="none" strokeLinecap="round" /><path d="M108 98 Q 119 90 130 99" stroke="#1A0F08" strokeWidth={m ? 1.8 : 2.4} fill="none" strokeLinecap="round" />
        <path d="M74 103 Q 81 106 88 103" stroke={skin[2]} strokeWidth="1.1" fill="none" opacity=".6" /><path d="M112 103 Q 119 106 126 103" stroke={skin[2]} strokeWidth="1.1" fill="none" opacity=".6" />
      </g>
      <g className="tchr-lids" fill={skin[1]}><path d="M70 90 L 92 90 L 92 104 L 70 104 Z" /><path d="M108 90 L 130 90 L 130 104 L 108 104 Z" /></g>
      {/* nose */}
      <path d="M97 102 C 96 110, 94 116, 93 120" stroke={skin[2]} strokeWidth="1.6" fill="none" opacity=".55" strokeLinecap="round" />
      <path d="M92 121 Q 95 125 100 125 Q 105 125 108 121" stroke={skin[2]} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M93 120 Q 91 117 94 115" stroke={skin[2]} strokeWidth="1.6" fill="none" opacity=".8" /><path d="M107 120 Q 109 117 106 115" stroke={skin[2]} strokeWidth="1.6" fill="none" opacity=".8" />
      <ellipse cx="100" cy="118" rx="4" ry="3" fill="#fff" opacity=".06" />
      {/* mouth: dark opening between the lips; lower lip and jaw drop with the voice */}
      <g className="tchr-mouth">
        <ellipse className="tchr-open" cx="100" cy="138" rx="10" ry="5" fill="#2A0B10" />
        <rect className="tchr-teeth" x="92" y="135.5" width="16" height="3" rx="1.5" fill="#F3EDE4" />
        <path d="M86 136 Q 93 131 100 133.5 Q 107 131 114 136 Q 100 137.5 86 136 Z" fill={`url(#lp-${id})`} />
        <g className="tchr-lower"><path d="M88 137 Q 100 146 112 137 Q 100 140 88 137 Z" fill={`url(#lp-${id})`} /><path d="M95 140 Q 100 142 105 140" stroke="#fff" strokeWidth="1" opacity=".18" fill="none" /></g>
      </g>
    </svg>
  );
}
