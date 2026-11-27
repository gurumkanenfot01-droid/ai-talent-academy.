// Renders lesson text with **bold**, *italic* and `code`.
export default function Rich({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((s, i) => {
    if (s.startsWith("**") && s.endsWith("**")) return <strong key={i}>{s.slice(2, -2)}</strong>;
    if (s.startsWith("`") && s.endsWith("`")) return <code key={i}>{s.slice(1, -1)}</code>;
    if (s.length > 2 && s.startsWith("*") && s.endsWith("*")) return <em key={i}>{s.slice(1, -1)}</em>;
    return s;
  });
}
