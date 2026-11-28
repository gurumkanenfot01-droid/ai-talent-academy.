// Photo credits: every lesson photo is openly licensed (Wikimedia Commons).
import { PHOTOS } from "../visual/photos.js";
import { THEMES, DEFAULT_THEME } from "../visual/themes.js";

export default function Credits() {
  const label = Object.fromEntries([...THEMES, DEFAULT_THEME].map((t) => [t.id, t.label]));
  const rows = Object.entries(PHOTOS).flatMap(([id, list]) => list.map((p) => ({ id, p })));
  return (
    <div className="page narrow">
      <div className="eyebrow">About</div>
      <h1 style={{ fontSize: "2rem", marginTop: 6 }}>Photo credits</h1>
      <p className="muted">The photos in our lessons come from Wikimedia Commons and are free to reuse under the licences below. Thank you to every photographer. Photos were resized and cropped to fit the lessons.</p>
      <div className="credit-grid">
        {rows.map(({ id, p: [file, title, author, license, licUrl, page] }) => (
          <figure key={file} className="credit-card card">
            <img src={`photos/${file}`} alt="" loading="lazy" />
            <figcaption className="small">
              <b>{label[id] || id}</b><br />
              <a href={page} target="_blank" rel="noreferrer">{title.replace(/^File:/, "").replace(/\.\w+$/, "")}</a><br />
              by {author} · <a href={licUrl} target="_blank" rel="noreferrer">{license}</a>
            </figcaption>
          </figure>
        ))}
      </div>
      {!rows.length && <p className="muted">No photos yet.</p>}
    </div>
  );
}
