// A real photo for a lesson topic (openly licensed, with credit). Falls back to the colour picture.
import { PHOTOS } from "../../visual/photos.js";
import ConceptArt from "./ConceptArt.jsx";

function pick(list, seed = "") {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}
// New themes reuse the closest photo set until they get their own.
// Themes with a single photo also borrow from the closest set so lessons vary.
const PHOTO_ALIAS = { audio: "language", video: "image", agent: "automation", search: "factcheck", moderation: "safety", chat: "writing" };
export const photoFor = (theme, seed) => { const own = PHOTOS[theme?.id] || [], alias = PHOTOS[PHOTO_ALIAS[theme?.id]] || []; const l = own.length >= 2 ? own : own.length ? [...own, ...alias.slice(0, 1)] : alias.length ? alias : PHOTOS.default; return l?.length ? pick(l, seed || theme?.id || "") : null; };

export default function LessonPhoto({ theme, seed, title, height, compact, ratio }) {
  const p = photoFor(theme, seed || title);
  if (!p) return <ConceptArt theme={theme} title={title} height={height} compact={compact} />;
  const [file, , author, license, , page] = p;
  return (
    <figure className={`lesson-photo${compact ? " compact" : ""}`} style={height ? { "--h": `${height}px` } : ratio ? { aspectRatio: ratio } : undefined}>
      <img src={`photos/${file}`} alt={`Photo: ${theme.label}${title ? ` (${title})` : ""}`} loading="lazy" decoding="async" />
      <a className="lp-credit" href={page} target="_blank" rel="noreferrer" title={`Photo: ${author}, ${license}. Tap for source.`} onClick={(e) => e.stopPropagation()}>© {author.length > 28 ? `${author.slice(0, 26)}…` : author} · {license}</a>
      {!compact && title && <figcaption><span className="ca-tag">{theme.label}</span><span>{title}</span></figcaption>}
    </figure>
  );
}
