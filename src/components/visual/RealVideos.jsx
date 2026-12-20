// "Watch a real expert": embedded YouTube explainers for this lecture (click to load, so pages stay fast).
import { useState } from "react";
import { Play, ExternalLink, Clapperboard } from "lucide-react";
import { REAL_VIDEOS } from "../../data/realVideos.js";

export function One({ v, onPlay }) {
  const [on, setOn] = useState(false);
  return (
    <div className="rv-item">
      <div className="rv-frame">
        {on ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
          : <button className="rv-cover" onClick={() => { setOn(true); onPlay?.(v); }} aria-label={`Play: ${v.title}`} style={{ backgroundImage: `url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)` }}><span className="rv-play"><Play size={26} /></span></button>}
      </div>
      <div className="rv-meta"><b>{v.title}</b><span className="small muted">{v.channel} · <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">Open on YouTube <ExternalLink size={11} /></a></span></div>
    </div>
  );
}

export default function RealVideos({ id }) {
  const list = REAL_VIDEOS[id];
  if (!list?.length) return null;
  return (
    <section className="card rv">
      <div className="row" style={{ gap: 8 }}><Clapperboard size={18} color="#DC2626" /><h3 className="grow" style={{ margin: 0, fontSize: "1.05rem" }}>Watch a real expert explain it</h3></div>
      <div className={`rv-grid n${list.length}`}>{list.map((v) => <One key={v.id} v={v} />)}</div>
    </section>
  );
}
