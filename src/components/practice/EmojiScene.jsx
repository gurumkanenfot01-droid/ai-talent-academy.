import { itemEmoji } from "../../practice/images.js";

// A cartoon "photo" built from emoji on a sky/ground background.
export default function EmojiScene({ scene, label = "Practice image" }) {
  const [sky, ground] = scene.bg;
  return (
    <svg className="emoji-scene" viewBox="0 0 100 62" role="img" aria-label={label}>
      <rect x="0" y="0" width="100" height="62" fill={sky} />
      <rect x="0" y="30" width="100" height="32" fill={ground} />
      <circle cx="90" cy="7" r="4" fill="#FFE07A" opacity=".9" />
      {scene.objects.map((o, i) => (
        <text key={i} x={o.x} y={o.y + 14} fontSize={o.size} textAnchor="middle" dominantBaseline="middle">{itemEmoji(o.key)}</text>
      ))}
    </svg>
  );
}
