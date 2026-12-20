import { PipFigure } from "./Pip.jsx";
import Rich from "./Rich.jsx";

// Cartoon concept illustrations, drawn as SVG (sharp on every screen, work offline).
const NAVY = "#0B2545", TEAL = "#0E8C83", CORAL = "#F2603F", SUN = "#FFD166", SKY = "#BDE0FE", MINT = "#CFF5EC", LILAC = "#E4DDFB", PAPER = "#FFFDF7";
const T = { fontFamily: "Sora, Inter, sans-serif", fill: NAVY };

function Bubble({ x, y, w, lines, tail = "left" }) {
  const h = 16 + lines.length * 17;
  const tx = tail === "left" ? x + 18 : x + w - 18;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
      <path d={`M${tx - 8} ${y + h - 1} L${tx + (tail === "left" ? -14 : 14)} ${y + h + 16} L${tx + 8} ${y + h - 1} Z`} fill="#fff" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={tx - 9} y={y + h - 4} width="18" height="5" fill="#fff" />
      {lines.map((l, i) => <text key={i} x={x + 12} y={y + 24 + i * 17} fontSize="13" {...T}>{l}</text>)}
    </g>
  );
}
const Label = ({ x, y, children, size = 13, anchor = "middle", weight = 600, fill = NAVY, mono }) => (
  <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={weight} fontFamily={mono ? "JetBrains Mono, monospace" : T.fontFamily} fill={fill}>{children}</text>
);
const Arrow = ({ d, color = NAVY }) => (
  <g><path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrowhead)" /></g>
);

const SCENES = {
  computer: {
    title: "How a computer follows instructions",
    caption: "Every program works like this: information goes IN, the computer PROCESSES it by following your instructions exactly, and a result comes OUT.",
    draw: () => (
      <>
        <rect x="20" y="120" width="110" height="60" rx="10" fill={SKY} stroke={NAVY} strokeWidth="3" />
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={30 + c * 19} y={130 + r * 15} width="14" height="10" rx="2" fill="#fff" stroke={NAVY} strokeWidth="1.5" />))}
        <Label x="75" y="205">INPUT</Label>
        <Label x="75" y="222" size="11" weight="400">keyboard, mouse, typing</Label>
        <Arrow d="M138 150 L172 150" />
        <rect x="185" y="105" width="90" height="90" rx="10" fill={SUN} stroke={NAVY} strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => <g key={i}><line x1={195 + i * 22} y1="95" x2={195 + i * 22} y2="105" stroke={NAVY} strokeWidth="3" /><line x1={195 + i * 22} y1="195" x2={195 + i * 22} y2="205" stroke={NAVY} strokeWidth="3" /></g>)}
        <Label x="230" y="146" size="16" weight="700">CPU</Label>
        <Label x="230" y="166" size="10" weight="400" mono>10110 01101</Label>
        <Label x="230" y="222">PROCESS</Label>
        <Arrow d="M283 150 L317 150" />
        <rect x="330" y="110" width="120" height="80" rx="8" fill={NAVY} />
        <rect x="338" y="118" width="104" height="64" rx="4" fill={MINT} />
        <Label x="390" y="155" size="12" mono>Hello!</Label>
        <rect x="378" y="190" width="24" height="12" fill={NAVY} />
        <Label x="390" y="222">OUTPUT</Label>
        <PipFigure x={60} y={62} s={0.75} mood="point" />
        <Bubble x={100} y={12} w={300} lines={["I only understand 1s and 0s, so Python", "translates your code for me!"]} />
      </>
    ),
  },
  algorithm: {
    title: "An algorithm is like a recipe",
    caption: "An algorithm is a list of clear steps in the right order, just like a recipe for making tea. Computers need every step spelled out.",
    draw: () => (
      <>
        <rect x="150" y="20" width="200" height="200" rx="10" fill={PAPER} stroke={NAVY} strokeWidth="3" />
        <Label x="250" y="48" size="15" weight="700">Recipe: Cup of tea</Label>
        {["1. Boil the water", "2. Put tea bag in cup", "3. Pour in hot water", "4. Wait 3 minutes", "5. Sugar? If yes, add it", "6. Serve!"].map((s, i) => (
          <g key={i}>
            <rect x="166" y={64 + i * 24} width="14" height="14" rx="3" fill={i < 3 ? TEAL : "#fff"} stroke={NAVY} strokeWidth="2" />
            {i < 3 && <path d={`M169 ${71 + i * 24} l3 3 l6 -7`} stroke="#fff" strokeWidth="2" fill="none" />}
            <Label x="188" y={76 + i * 24} size="12" anchor="start" weight={i === 4 ? 700 : 400} fill={i === 4 ? CORAL : NAVY}>{s}</Label>
          </g>
        ))}
        <g transform="translate(400 140)">
          <path d="M-22 -10 h44 v30 a14 14 0 0 1 -14 14 h-16 a14 14 0 0 1 -14 -14 z" fill="#fff" stroke={NAVY} strokeWidth="3" />
          <path d="M22 -2 a10 10 0 0 1 0 18" fill="none" stroke={NAVY} strokeWidth="3" />
          <path d="M-8 -20 q4 -8 0 -14 M4 -20 q4 -8 0 -14" stroke="#9AA7B8" strokeWidth="2.5" fill="none" />
          <rect x="-18" y="-4" width="36" height="8" fill="#C98B4E" />
        </g>
        <PipFigure x={80} y={150} s={0.85} mood="think" />
        <Bubble x={12} y={30} w={128} lines={["Step 5 is a", "decision!"]} />
      </>
    ),
  },
  variable: {
    title: "A variable is a labelled box",
    caption: "A variable stores a value under a name. `age = 21` means: take a box, label it “age”, and put 21 inside. You can change what's in the box later.",
    draw: () => (
      <>
        {[["name", "\"Ada\"", SKY], ["age", "21", SUN], ["height", "1.68", LILAC]].map(([n, v, col], i) => (
          <g key={n} transform={`translate(${150 + i * 105} 95)`}>
            <path d="M0 30 L15 10 L85 10 L70 30 Z" fill={col} stroke={NAVY} strokeWidth="2.5" />
            <rect x="0" y="30" width="70" height="70" fill={col} stroke={NAVY} strokeWidth="2.5" />
            <path d="M70 30 L85 10 L85 80 L70 100 Z" fill={col} stroke={NAVY} strokeWidth="2.5" style={{ filter: "brightness(.9)" }} />
            <rect x="8" y="-22" width="56" height="22" rx="5" fill="#fff" stroke={NAVY} strokeWidth="2" />
            <Label x="36" y="-6" size="12" mono>{n}</Label>
            <Label x="35" y="72" size="15" weight="700" mono>{v}</Label>
          </g>
        ))}
        <Label x="305" y="225" size="14" mono>name = "Ada"   age = 21   height = 1.68</Label>
        <PipFigure x={70} y={140} s={0.9} mood="point" />
        <Bubble x={20} y={14} w={230} lines={["The label is the name.", "The thing inside is the value."]} />
      </>
    ),
  },
  string: {
    title: "A string is characters on a string",
    caption: "Text is a row of characters, like beads on a thread. Each bead has a position (index) starting at 0. Negative positions count from the end.",
    draw: () => (
      <>
        <path d="M60 110 Q250 130 440 110" stroke={NAVY} strokeWidth="3" fill="none" />
        {"PYTHON".split("").map((ch, i) => (
          <g key={i} transform={`translate(${100 + i * 60} ${112 + Math.sin((i / 5) * Math.PI) * 9})`}>
            <circle r="24" fill={[SKY, SUN, MINT, LILAC, "#FFD6CC", SKY][i]} stroke={NAVY} strokeWidth="2.5" />
            <Label x="0" y="7" size="20" weight="700" mono>{ch}</Label>
            <Label x="0" y="-36" size="13" fill={TEAL} mono>{i}</Label>
            <Label x="0" y="50" size="12" fill={CORAL} mono>{i - 6}</Label>
          </g>
        ))}
        <Label x="40" y="78" size="12" anchor="start" fill={TEAL}>index →</Label>
        <Label x="22" y="166" size="12" anchor="start" fill={CORAL}>from end →</Label>
        <Label x="230" y="215" size="13" mono>word[0] → "P"   word[-1] → "N"   word[0:3] → "PYT"</Label>
        <PipFigure x={468} y={50} s={0.5} mood="happy" />
      </>
    ),
  },
  list: {
    title: "A list is like a train",
    caption: "A list keeps items in order, like carriages on a train. Each carriage has a number (index) starting at 0. You can add carriages with append().",
    draw: () => (
      <>
        <line x1="10" y1="178" x2="490" y2="178" stroke={NAVY} strokeWidth="3" />
        <g transform="translate(28 100)">
          <rect x="0" y="20" width="70" height="55" rx="8" fill={CORAL} stroke={NAVY} strokeWidth="3" />
          <rect x="40" y="0" width="30" height="32" rx="5" fill={CORAL} stroke={NAVY} strokeWidth="3" />
          <rect x="12" y="2" width="14" height="20" fill={NAVY} />
          <rect x="45" y="6" width="18" height="14" rx="3" fill={SKY} />
          <circle cx="18" cy="77" r="10" fill={NAVY} /><circle cx="52" cy="77" r="10" fill={NAVY} />
          <Label x="35" y="58" size="12" fill="#fff">fruits</Label>
        </g>
        {["mango", "banana", "orange", "pawpaw"].map((f, i) => (
          <g key={f} transform={`translate(${112 + i * 95} 115)`}>
            <line x1="-14" y1="42" x2="0" y2="42" stroke={NAVY} strokeWidth="3" />
            <rect x="0" y="5" width="82" height="55" rx="8" fill={i === 3 ? MINT : [SKY, SUN, LILAC][i]} stroke={NAVY} strokeWidth="3" strokeDasharray={i === 3 ? "6 4" : "0"} />
            <Label x="41" y="38" size="13" mono>"{f}"</Label>
            <circle cx="18" cy="62" r="9" fill={NAVY} /><circle cx="64" cy="62" r="9" fill={NAVY} />
            <circle cx="41" cy="-12" r="13" fill="#fff" stroke={TEAL} strokeWidth="2.5" />
            <Label x="41" y="-7" size="13" fill={TEAL} weight="700">{i}</Label>
          </g>
        ))}
        <Label x="440" y="210" size="12" fill={TEAL}>append("pawpaw")</Label>
        <Label x="200" y="218" size="13" mono>fruits[0] → "mango"</Label>
        <PipFigure x={455} y={50} s={0.6} mood="wow" />
      </>
    ),
  },
  dict: {
    title: "A dictionary is a cabinet of labelled drawers",
    caption: "A dictionary stores values under labels (keys). To find something you use its label, not its position: student[\"age\"] opens the drawer labelled age.",
    draw: () => (
      <>
        <rect x="150" y="30" width="180" height="190" rx="8" fill="#C98B4E" stroke={NAVY} strokeWidth="3" />
        {[["\"name\"", "\"Ada\""], ["\"age\"", "21"], ["\"city\"", "\"Lagos\""]].map(([k, v], i) => (
          <g key={k} transform={`translate(162 ${44 + i * 58})`}>
            <rect width="156" height="48" rx="5" fill={PAPER} stroke={NAVY} strokeWidth="2.5" />
            <rect x="40" y="10" width="76" height="20" rx="4" fill="#fff" stroke={NAVY} strokeWidth="1.5" />
            <Label x="78" y="25" size="12" mono>{k}</Label>
            <rect x="66" y="34" width="24" height="6" rx="3" fill={NAVY} />
            {i === 1 && (
              <g>
                <path d="M156 24 L230 24" stroke={NAVY} strokeWidth="2" strokeDasharray="4 4" />
                <rect x="232" y="6" width="70" height="40" rx="6" fill={SUN} stroke={NAVY} strokeWidth="2.5" />
                <Label x="267" y="32" size="16" weight="700" mono>{v}</Label>
              </g>
            )}
          </g>
        ))}
        <Label x="430" y="170" size="12">← the value</Label>
        <Label x="240" y="236" size="13" mono>student["age"] → 21</Label>
        <PipFigure x={80} y={150} s={0.85} mood="point" />
        <Bubble x={14} y={30} w={128} lines={["Find it by its", "label (key)!"]} />
      </>
    ),
  },
  if: {
    title: "if / else is a fork in the road",
    caption: "The program reaches a question. If the answer is True it goes one way; otherwise (else) it goes the other way. Only one path is taken.",
    draw: () => (
      <>
        <path d="M250 235 L250 150 L120 60 M250 150 L380 60" stroke="#D9CFBE" strokeWidth="40" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M250 235 L250 150 L120 60 M250 150 L380 60" stroke="#fff" strokeWidth="3" strokeDasharray="10 10" fill="none" />
        <g transform="translate(250 112)">
          <rect x="-4" y="0" width="8" height="40" fill={NAVY} />
          <path d="M0 -38 L58 0 L0 38 L-58 0 Z" fill={SUN} stroke={NAVY} strokeWidth="3" />
          <Label x="0" y="5" size="12" mono>age &gt;= 18?</Label>
        </g>
        <rect x="40" y="18" width="120" height="44" rx="10" fill={MINT} stroke={NAVY} strokeWidth="2.5" />
        <Label x="100" y="37" size="12" fill={TEAL} weight="700">True (Yes)</Label>
        <Label x="100" y="54" size="11">“You are an adult”</Label>
        <rect x="340" y="18" width="130" height="44" rx="10" fill="#FFD6CC" stroke={NAVY} strokeWidth="2.5" />
        <Label x="405" y="37" size="12" fill={CORAL} weight="700">else (No)</Label>
        <Label x="405" y="54" size="11">“You are a minor”</Label>
        <PipFigure x={205} y={200} s={0.6} mood="think" />
        <Label x="400" y="215" size="13" mono>age = 20 → goes left</Label>
      </>
    ),
  },
  loop: {
    title: "A loop is a running track",
    caption: "A loop repeats the same steps, like running laps. for number in range(1, 6) runs 5 laps; each lap, number is the next value: 1, 2, 3, 4, 5.",
    draw: () => (
      <>
        <ellipse cx="250" cy="125" rx="200" ry="85" fill="#F4A261" opacity=".35" stroke={NAVY} strokeWidth="3" />
        <ellipse cx="250" cy="125" rx="150" ry="45" fill={MINT} stroke={NAVY} strokeWidth="3" />
        <ellipse cx="250" cy="125" rx="175" ry="65" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" />
        <Label x="250" y="122" size="13" mono>for number in range(1, 6):</Label>
        <Label x="250" y="142" size="13" mono>    print(number)</Label>
        {[1, 2, 3, 4, 5].map((n, i) => {
          const a = Math.PI * (0.95 + i * 0.27);
          return (
            <g key={n} transform={`translate(${250 + Math.cos(a) * 176} ${125 + Math.sin(a) * 66})`}>
              <circle r="15" fill={n === 3 ? CORAL : "#fff"} stroke={NAVY} strokeWidth="2.5" />
              <Label x="0" y="5" size="13" weight="700" fill={n === 3 ? "#fff" : NAVY}>{n}</Label>
            </g>
          );
        })}
        <PipFigure x={420} y={185} s={0.6} mood="happy" />
        <Bubble x={330} y={6} w={160} lines={["Lap 3: number = 3"]} tail="right" />
      </>
    ),
  },
  function: {
    title: "A function is a machine",
    caption: "A function takes input, does its job, and gives back output. You build the machine once with def, then use (call) it as many times as you like.",
    draw: () => (
      <>
        <path d="M85 40 L145 40 L130 80 L100 80 Z" fill={SUN} stroke={NAVY} strokeWidth="3" />
        <Label x="115" y="30" size="12" mono>"Ada"</Label>
        <Label x="60" y="62" size="11" anchor="end">input →</Label>
        <rect x="70" y="80" width="250" height="110" rx="14" fill={TEAL} stroke={NAVY} strokeWidth="3" />
        <rect x="90" y="96" width="140" height="34" rx="6" fill={PAPER} stroke={NAVY} strokeWidth="2" />
        <Label x="160" y="118" size="13" mono>greet(name)</Label>
        {[[270, 120, 18], [295, 150, 12]].map(([cx, cy, r], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill={SUN} stroke={NAVY} strokeWidth="2.5" />
            <circle cx={cx} cy={cy} r={r / 3} fill={NAVY} />
          </g>
        ))}
        <circle cx="110" cy="165" r="7" fill={CORAL} /><circle cx="134" cy="165" r="7" fill={SUN} /><circle cx="158" cy="165" r="7" fill="#7BD389" />
        <path d="M320 165 L380 165 L380 195" stroke={NAVY} strokeWidth="3" fill="none" />
        <rect x="335" y="198" width="140" height="34" rx="8" fill={MINT} stroke={NAVY} strokeWidth="2.5" />
        <Label x="405" y="220" size="13" mono>"Hello, Ada!"</Label>
        <Label x="440" y="185" size="11">← output (return)</Label>
        <PipFigure x={420} y={90} s={0.7} mood="wow" />
      </>
    ),
  },
  class: {
    title: "A class is a blueprint; objects are what you build",
    caption: "A class describes what every object will have (attributes) and do (methods). From one Car blueprint you can build many cars, each with its own colour.",
    draw: () => (
      <>
        <rect x="20" y="40" width="150" height="160" rx="8" fill="#2E73D9" stroke={NAVY} strokeWidth="3" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1="20" y1={60 + i * 20} x2="170" y2={60 + i * 20} stroke="#fff" strokeOpacity=".2" />)}
        <Label x="95" y="66" size="14" fill="#fff" weight="700" mono>class Car</Label>
        <Label x="35" y="96" size="11" fill="#fff" anchor="start" mono>colour</Label>
        <Label x="35" y="116" size="11" fill="#fff" anchor="start" mono>speed</Label>
        <Label x="35" y="146" size="11" fill="#fff" anchor="start" mono>drive()</Label>
        <Label x="35" y="166" size="11" fill="#fff" anchor="start" mono>brake()</Label>
        <Label x="95" y="220" size="12">Blueprint (class)</Label>
        {[[CORAL, "red"], [SUN, "yellow"], ["#7BD389", "green"]].map(([col, name], i) => (
          <g key={name} transform={`translate(260 ${30 + i * 66})`}>
            <path d="M0 -4 L170 30" stroke={NAVY} strokeOpacity="0" />
            <rect x="0" y="16" width="110" height="26" rx="10" fill={col} stroke={NAVY} strokeWidth="2.5" />
            <path d="M22 16 L36 0 L76 0 L92 16 Z" fill={col} stroke={NAVY} strokeWidth="2.5" />
            <rect x="40" y="4" width="16" height="11" fill={SKY} /><rect x="60" y="4" width="18" height="11" fill={SKY} />
            <circle cx="24" cy="44" r="9" fill={NAVY} /><circle cx="86" cy="44" r="9" fill={NAVY} />
            <Label x="118" y="36" size="11" anchor="start" mono>Car("{name}")</Label>
          </g>
        ))}
        <Arrow d="M175 120 L245 120" />
        <Label x="210" y="110" size="11">build</Label>
        <PipFigure x={470} y={40} s={0.42} mood="happy" />
      </>
    ),
  },
  error: {
    title: "Bugs and errors",
    caption: "An error message (traceback) is a clue, not a disaster. Read the LAST line first: it names the error and says what went wrong. Then look at the line number.",
    draw: () => (
      <>
        <rect x="190" y="40" width="290" height="120" rx="10" fill={NAVY} />
        <Label x="205" y="68" size="11" anchor="start" fill="#9FB3C8" mono>Traceback (most recent call last):</Label>
        <Label x="205" y="90" size="11" anchor="start" fill="#9FB3C8" mono>  line 2, in &lt;module&gt;</Label>
        <Label x="205" y="112" size="11" anchor="start" fill="#9FB3C8" mono>    print(prices[5])</Label>
        <rect x="198" y="124" width="274" height="24" rx="5" fill={CORAL} opacity=".9" />
        <Label x="205" y="141" size="12" anchor="start" fill="#fff" weight="700" mono>IndexError: list index out of range</Label>
        <Label x="335" y="185" size="12" fill={CORAL}>↑ read this line first!</Label>
        <g transform="translate(110 120)">
          <ellipse cx="0" cy="0" rx="22" ry="16" fill="#7BD389" stroke={NAVY} strokeWidth="2.5" />
          <circle cx="-18" cy="-10" r="7" fill="#7BD389" stroke={NAVY} strokeWidth="2.5" />
          <path d="M-8 -14 l-6 -14 M-22 -14 l-8 -12" stroke={NAVY} strokeWidth="2" />
          {[-10, 0, 10].map((x) => <path key={x} d={`M${x} 14 l-4 10 M${x} -14 l-4 -8`} stroke={NAVY} strokeWidth="2" />)}
          <circle cx="-20" cy="-12" r="2" fill={NAVY} />
        </g>
        <g transform="translate(95 105)">
          <circle r="34" fill="none" stroke={NAVY} strokeWidth="5" />
          <circle r="31" fill={SKY} opacity=".25" />
          <line x1="24" y1="24" x2="52" y2="52" stroke={NAVY} strokeWidth="8" strokeLinecap="round" />
        </g>
        <PipFigure x={60} y={200} s={0.5} mood="oops" />
      </>
    ),
  },
  file: {
    title: "Files keep information after the program ends",
    caption: "Variables disappear when a program stops. Files stay on the computer. open() with \"w\" writes (replaces), \"a\" appends (adds to the end), \"r\" reads.",
    draw: () => (
      <>
        <path d="M150 70 L210 70 L222 84 L330 84 L330 210 L150 210 Z" fill={SUN} stroke={NAVY} strokeWidth="3" />
        <g transform="translate(205 40)">
          <path d="M0 0 L80 0 L100 20 L100 130 L0 130 Z" fill="#fff" stroke={NAVY} strokeWidth="3" />
          <path d="M80 0 L80 20 L100 20" fill="none" stroke={NAVY} strokeWidth="2.5" />
          <Label x="50" y="40" size="12" mono>notes.txt</Label>
          {[0, 1, 2].map((i) => <line key={i} x1="14" y1={60 + i * 16} x2="86" y2={60 + i * 16} stroke="#9AA7B8" strokeWidth="3" strokeLinecap="round" />)}
        </g>
        <path d="M150 110 L330 110 L330 210 L150 210 Z" fill="#F7C548" stroke={NAVY} strokeWidth="3" />
        <Arrow d="M20 100 L140 100" color={TEAL} />
        <Label x="80" y="86" size="11" fill={TEAL} weight="700">write "w" / add "a"</Label>
        <Arrow d="M315 150 L440 150" color={CORAL} />
        <Label x="390" y="140" size="12" fill={CORAL} weight="700">read "r"</Label>
        <PipFigure x={70} y={175} s={0.6} mood="happy" />
        <Label x="415" y="195" size="11" mono>open("notes.txt")</Label>
      </>
    ),
  },
  database: {
    title: "A database is tables linked by keys",
    caption: "Each table holds one kind of thing. A primary key (ID) is unique for every row; a foreign key in another table points to it, linking the tables.",
    draw: () => {
      const table = (x, y, title, cols, rows, keyCol) => (
        <g transform={`translate(${x} ${y})`}>
          <rect width={cols.length * 62} height="26" rx="6" fill={TEAL} stroke={NAVY} strokeWidth="2.5" />
          <Label x={cols.length * 31} y="18" size="12" fill="#fff" weight="700">{title}</Label>
          {cols.map((c, i) => (
            <g key={c}>
              <rect x={i * 62} y="26" width="62" height="22" fill={i === keyCol ? SUN : MINT} stroke={NAVY} strokeWidth="1.5" />
              <Label x={i * 62 + 31} y="41" size="10.5" mono>{c}</Label>
              {rows.map((r, j) => (
                <g key={j}>
                  <rect x={i * 62} y={48 + j * 22} width="62" height="22" fill="#fff" stroke={NAVY} strokeWidth="1.5" />
                  <Label x={i * 62 + 31} y={63 + j * 22} size="10.5" weight="400" mono>{r[i]}</Label>
                </g>
              ))}
            </g>
          ))}
        </g>
      );
      return (
        <>
          {table(20, 40, "students", ["id (PK)", "name", "city"], [["1", "Ada", "Lagos"], ["2", "Bola", "Abuja"], ["3", "Chidi", "Lagos"]], 0)}
          {table(270, 40, "enrollments", ["stud_id", "course", "score"], [["1", "Python", "88"], ["1", "SQL", "92"], ["2", "Python", "75"]], 0)}
          <path d="M60 62 C 150 20, 240 20, 300 62" stroke={CORAL} strokeWidth="3" fill="none" strokeDasharray="6 5" markerEnd="url(#arrowhead)" />
          <Label x="190" y="24" size="11" fill={CORAL} weight="700">stud_id (foreign key) → id (primary key)</Label>
          <Label x="250" y="200" size="13" mono>SELECT name FROM students WHERE city = 'Lagos'</Label>
          <PipFigure x={460} y={190} s={0.45} mood="point" flip />
        </>
      );
    },
  },
  api: {
    title: "An API is like a waiter",
    caption: "Your app (the customer) can't go into the kitchen (the server). It sends a request through the API (the waiter) and gets a response back, usually as JSON.",
    draw: () => (
      <>
        <rect x="18" y="80" width="110" height="80" rx="10" fill={SKY} stroke={NAVY} strokeWidth="3" />
        <Label x="73" y="115" size="13" weight="700">Your app</Label>
        <Label x="73" y="135" size="11" weight="400">(customer)</Label>
        <rect x="370" y="60" width="115" height="120" rx="10" fill="#FFD6CC" stroke={NAVY} strokeWidth="3" />
        <rect x="390" y="40" width="75" height="22" rx="4" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
        <Label x="428" y="112" size="13" weight="700">Server</Label>
        <Label x="428" y="132" size="11" weight="400">(kitchen + data)</Label>
        <Arrow d="M138 96 L210 96" color={TEAL} />
        <Label x="174" y="86" size="11" fill={TEAL} weight="700">request</Label>
        <Label x="174" y="70" size="10" mono>GET /weather</Label>
        <Arrow d="M290 96 L360 96" color={TEAL} />
        <Arrow d="M360 150 L290 150" color={CORAL} />
        <Arrow d="M210 150 L138 150" color={CORAL} />
        <Label x="174" y="172" size="11" fill={CORAL} weight="700">response</Label>
        <Label x="174" y="188" size="10" mono>{'{"temp": 31}'}</Label>
        <PipFigure x={250} y={130} s={0.8} mood="happy" />
        <Label x="250" y="222" size="12" weight="700">API (waiter)</Label>
        <ellipse cx="286" cy="96" rx="22" ry="5" fill="#C9D3DE" stroke={NAVY} strokeWidth="2" />
      </>
    ),
  },
  stackqueue: {
    title: "Stacks and queues",
    caption: "A stack is Last In, First Out, like a pile of plates (Undo works this way). A queue is First In, First Out, like people waiting at the bank.",
    draw: () => (
      <>
        <Label x="110" y="30" size="14" weight="700">Stack (LIFO)</Label>
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx="110" cy={185 - i * 22} rx="60" ry="12" fill={i === 3 ? SUN : "#fff"} stroke={NAVY} strokeWidth="2.5" />)}
        <Arrow d="M190 60 L190 105" color={TEAL} />
        <Label x="205" y="70" size="11" anchor="start" fill={TEAL}>push (append)</Label>
        <Arrow d="M30 105 L30 60" color={CORAL} />
        <Label x="18" y="50" size="11" anchor="start" fill={CORAL}>pop: last one out</Label>
        <line x1="250" y1="40" x2="250" y2="215" stroke="#D9CFBE" strokeWidth="2" strokeDasharray="6 6" />
        <Label x="380" y="30" size="14" weight="700">Queue (FIFO)</Label>
        <rect x="440" y="80" width="40" height="110" rx="6" fill={SKY} stroke={NAVY} strokeWidth="2.5" />
        <Label x="460" y="210" size="11">counter</Label>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${410 - i * 50} 150)`}>
            <circle cy="-30" r="12" fill="#F4C7A1" stroke={NAVY} strokeWidth="2.5" />
            <rect x="-14" y="-18" width="28" height="40" rx="10" fill={[CORAL, TEAL, "#7BD389"][i]} stroke={NAVY} strokeWidth="2.5" />
            <Label x="0" y="45" size="11">{i + 1}{["st", "nd", "rd"][i]}</Label>
          </g>
        ))}
        <Label x="355" y="80" size="11" fill={CORAL}>first in, first served →</Label>
      </>
    ),
  },
  transcription: {
    title: "From sound to transcript",
    caption: "The recording is turned into text **chunk by chunk**: listen, type exactly what was said, label each speaker and tag anything you truly can't hear.",
    draw: () => (
      <>
        <rect x="16" y="20" width="200" height="200" rx="16" fill={MINT} stroke={NAVY} strokeWidth="2.5" />
        <Label x="116" y="44" size="13" weight="700">Audio</Label>
        {Array.from({ length: 22 }, (_, k) => { const hgt = 10 + Math.abs(Math.sin(k * 1.7)) * 46 + (k % 5) * 3; return <rect key={k} x={32 + k * 8} y={110 - hgt / 2} width="5" height={hgt} rx="2" fill={k > 13 && k < 17 ? CORAL : TEAL} />; })}
        <Label x="116" y="160" size="11" weight="400">play 5–10 s · pause · type</Label>
        <rect x="70" y="174" width="92" height="30" rx="15" fill="#fff" stroke={NAVY} strokeWidth="2" />
        <path d="M100 181 L100 197 L113 189 Z" fill={NAVY} />
        <rect x="122" y="182" width="5" height="14" fill={NAVY} /><rect x="131" y="182" width="5" height="14" fill={NAVY} />
        <Arrow d="M222 120 L262 120" />
        <rect x="270" y="20" width="214" height="200" rx="16" fill={PAPER} stroke={NAVY} strokeWidth="2.5" />
        <Label x="377" y="44" size="13" weight="700">Transcript</Label>
        <Label x="284" y="76" size="12" anchor="start" fill={TEAL}>Speaker 1:</Label>
        <Label x="284" y="94" size="12" anchor="start" weight="400">Did the parcel arrive?</Label>
        <Label x="284" y="124" size="12" anchor="start" fill={CORAL}>Speaker 2:</Label>
        <Label x="284" y="142" size="12" anchor="start" weight="400">Yes, this morning, but</Label>
        <Label x="284" y="160" size="12" anchor="start" weight="400">one box was <tspan fill={CORAL} fontWeight="700">[inaudible]</tspan></Label>
        <Label x="377" y="200" size="11" weight="400">new speaker → new line</Label>
      </>
    ),
  },
  imagecheck: {
    title: "Checking an AI-made picture",
    caption: "Prompt: **\"two yellow balloons\"**. Tick each part of the prompt, then zoom in for glitches. Here the AI drew **three** balloons and a hand with **six fingers**.",
    draw: () => (
      <>
        <rect x="16" y="16" width="250" height="208" rx="14" fill={SKY} stroke={NAVY} strokeWidth="2.5" />
        <rect x="16" y="170" width="250" height="54" rx="0" fill="#9BD39B" />
        {[[70, 60], [110, 48], [150, 66]].map(([x, y], k) => <g key={k}><line x1={x} y1={y + 26} x2="118" y2="150" stroke={NAVY} strokeWidth="1.5" /><ellipse cx={x} cy={y} rx="20" ry="25" fill={SUN} stroke={NAVY} strokeWidth="2.5" /></g>)}
        <circle cx="118" cy="150" r="12" fill="#F4C7A1" stroke={NAVY} strokeWidth="2.5" />
        {[0, 1, 2, 3, 4, 5].map((k) => <line key={k} x1={110 + k * 3} y1="140" x2={106 + k * 4} y2="128" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />)}
        <circle cx="118" cy="140" r="26" fill="none" stroke={CORAL} strokeWidth="3" strokeDasharray="6 5" />
        <circle cx="110" cy="58" r="66" fill="none" stroke={CORAL} strokeWidth="3" strokeDasharray="6 5" opacity=".9" />
        <rect x="282" y="16" width="202" height="208" rx="14" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
        <Label x="383" y="42" size="13" weight="700">Checklist</Label>
        {[["Balloons are yellow", true], ["Exactly two balloons", false], ["In a park", true], ["Hand looks normal", false], ["No garbled text", true]].map(([t, ok], k) => (
          <g key={k} transform={`translate(296 ${66 + k * 32})`}>
            <circle cx="10" cy="-4" r="10" fill={ok ? "#7BD389" : CORAL} stroke={NAVY} strokeWidth="2" />
            <Label x="10" y="0" size="12" weight="700" fill="#fff">{ok ? "✓" : "✗"}</Label>
            <Label x="28" y="0" size="12" anchor="start" weight="400">{t}</Label>
          </g>
        ))}
      </>
    ),
  },
  agenttrace: {
    title: "Reading an AI agent's trajectory",
    caption: "An agent **acts** step by step. Check every tool call: right tool, right **arguments**, and does the final answer match what the tools really returned?",
    draw: () => (
      <>
        {[["Goal", "Book table for 4", MINT, true], ["search()", "Ikeja, 7pm, 4 ✓", SKY, true], ["book()", "people = 2 ✗", "#FFD6CC", false], ["Answer", "\"Booked for 4!\" ✗", "#FFD6CC", false]].map(([a, b, c, ok], k) => (
          <g key={k} transform={`translate(${14 + k * 122} 70)`}>
            <rect width="108" height="86" rx="14" fill={c} stroke={ok ? NAVY : CORAL} strokeWidth={ok ? 2.5 : 3.5} />
            <Label x="54" y="30" size="14" weight="700" mono>{a}</Label>
            <Label x="54" y="58" size="11" weight="400">{b}</Label>
            {k < 3 && <Arrow d="M110 43 L120 43" />}
          </g>
        ))}
        <Label x="250" y="40" size="13" weight="700">User → tools → final answer</Label>
        <Bubble x={250} y={170} w={234} lines={["The tool booked 2, but the agent", "told the user 4: a serious failure."]} />
        <PipFigure x={120} y={195} s={0.38} mood="think" />
      </>
    ),
  },
  searchrate: {
    title: "Rating search results",
    caption: "First decide the user's **intent**, then rate how well each result meets it. Official, trustworthy pages win; scams and wrong places fail.",
    draw: () => (
      <>
        <rect x="16" y="16" width="468" height="40" rx="20" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
        <circle cx="42" cy="36" r="8" fill="none" stroke={NAVY} strokeWidth="2.5" /><line x1="48" y1="42" x2="55" y2="49" stroke={NAVY} strokeWidth="2.5" />
        <Label x="66" y="41" size="14" anchor="start" weight="400">JAMB result checker</Label>
        <Label x="470" y="41" size="11" anchor="end" fill={TEAL}>Intent: Website / Do</Label>
        {[["Official JAMB portal", "Fully meets", "#7BD389", 5], ["Blog: how to check (links to portal)", "Moderately meets", SUN, 3], ["Pay ₦2,000 to check faster!", "Fails to meet", CORAL, 1]].map(([t, r, c, n], k) => (
          <g key={k} transform={`translate(16 ${72 + k * 54})`}>
            <rect width="468" height="44" rx="10" fill="#fff" stroke={NAVY} strokeWidth="2" />
            <Label x="14" y="27" size="12" anchor="start" weight="400">{t}</Label>
            <rect x="300" y="9" width="156" height="26" rx="13" fill={c} stroke={NAVY} strokeWidth="2" />
            <Label x="378" y="27" size="12" weight="700">{r} · {n}/5</Label>
          </g>
        ))}
      </>
    ),
  },
  moderation: {
    title: "A moderation decision",
    caption: "Read the **context**, find the **policy**, check the **exceptions** (news, education, warnings), then choose: allow, remove or escalate.",
    draw: () => (
      <>
        <rect x="16" y="24" width="210" height="190" rx="14" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
        <circle cx="40" cy="50" r="12" fill={LILAC} stroke={NAVY} strokeWidth="2" />
        <Label x="60" y="55" size="12" anchor="start" weight="700">@ada_lagos</Label>
        <Label x="30" y="88" size="12" anchor="start" weight="400">Beware! This "recruitment"</Label>
        <Label x="30" y="106" size="12" anchor="start" weight="400">page asks for a ₦20,000</Label>
        <Label x="30" y="124" size="12" anchor="start" weight="400">"processing fee". It's a</Label>
        <Label x="30" y="142" size="12" anchor="start" weight="400">scam. Don't pay!</Label>
        <rect x="30" y="166" width="90" height="26" rx="13" fill={SUN} stroke={NAVY} strokeWidth="2" />
        <Label x="75" y="184" size="11" weight="700">mentions: scam</Label>
        <Arrow d="M232 120 L262 120" />
        {[["Context", "a warning to others", MINT], ["Policy", "Scams & fraud", SKY], ["Exception", "warnings are allowed", LILAC]].map(([a, b, c], k) => (
          <g key={k} transform={`translate(270 ${24 + k * 50})`}>
            <rect width="214" height="40" rx="10" fill={c} stroke={NAVY} strokeWidth="2" />
            <Label x="12" y="25" size="12" anchor="start" weight="700">{a}:</Label>
            <Label x="86" y="25" size="12" anchor="start" weight="400">{b}</Label>
          </g>
        ))}
        <rect x="320" y="178" width="114" height="38" rx="19" fill="#7BD389" stroke={NAVY} strokeWidth="2.5" />
        <Label x="377" y="203" size="15" weight="800">ALLOW ✓</Label>
      </>
    ),
  },
  conversation: {
    title: "A multi-turn training conversation",
    caption: "In each reply the AI must remember **every earlier rule**. Here it keeps the ₦200k budget and Ibadan, and adds the new rule: **weekends only**.",
    draw: () => (
      <>
        <Bubble x={16} y={12} w={250} lines={["i want a small business,", "₦200k, in Ibadan"]} />
        <Bubble x={226} y={74} w={258} lines={["3 ideas under ₦200k in Ibadan.", "Products or services?"]} tail="right" />
        <Bubble x={16} y={140} w={200} lines={["services. weekends only"]} />
        <Bubble x={226} y={170} w={258} lines={["Weekend services, ₦200k, Ibadan ✓"]} tail="right" />
        <Label x="476" y="160" size="11" anchor="end" fill={TEAL}>AI</Label>
        <Label x="20" y="134" size="11" anchor="start" fill={CORAL}>User</Label>
      </>
    ),
  },
};

export const ILLUSTRATIONS = Object.keys(SCENES);
export const sceneTitle = (n) => SCENES[n]?.title;

export default function Illustration({ name, caption }) {
  const scene = SCENES[name];
  if (!scene) return null;
  return (
    <figure className="illus">
      <svg viewBox="0 0 500 240" role="img" aria-label={scene.title}>
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill={NAVY} />
          </marker>
        </defs>
        {scene.draw()}
      </svg>
      <figcaption>
        <strong>{scene.title}</strong>
        <span><Rich text={caption || scene.caption} /></span>
      </figcaption>
    </figure>
  );
}
