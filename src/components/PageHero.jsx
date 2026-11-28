// A section banner: a real photo under a navy gradient, with title, intro and optional stats.
import { PHOTOS } from "../visual/photos.js";

export const photoUrl = (theme, k = 0) => { const l = PHOTOS[theme]; return l?.length ? `photos/${l[k % l.length][0]}` : null; };

export default function PageHero({ eyebrow, title, text, photo, stats, children, accent = "teal" }) {
  const src = photoUrl(photo);
  return (
    <header className={`page-hero accent-${accent}${src ? "" : " no-photo"}`}>
      {src && <img className="page-hero-img" src={src} alt="" loading="eager" decoding="async" />}
      <div className="page-hero-in">
        {eyebrow && <div className="page-hero-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {stats?.length > 0 && (
          <div className="page-hero-stats">
            {stats.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
          </div>
        )}
        {children && <div className="page-hero-actions">{children}</div>}
      </div>
    </header>
  );
}
