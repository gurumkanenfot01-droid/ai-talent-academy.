// Videos a teacher added to a lecture (from the Teacher / Admin page). Shown on the lecture page itself.
import { useState } from "react";
import { PlayCircle, Plus, ExternalLink, Video } from "lucide-react";
import { embedUrl } from "../community/media.js";
import { useAdminData, listVideos, DEMO } from "../admin/api.js";
import { useAuth } from "../lib/auth.js";

const isFile = (url) => /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) || /\/storage\/v1\/object\/public\/lectures\//.test(url);
const isAudio = (url) => /\.(mp3|m4a|wav)(\?|$)/i.test(url);

export function VideoPlayer({ url, title }) {
  const embed = embedUrl(url);
  if (embed) return <div className="lv-frame"><iframe src={embed} title={title || "Lecture video"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" /></div>;
  if (isAudio(url)) return <audio src={url} controls preload="metadata" style={{ width: "100%" }} />;
  if (isFile(url)) return <div className="lv-frame"><video src={url} controls preload="metadata" playsInline /></div>;
  return <a className="btn" href={url} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Open the video</a>;
}

export const useIsTeacher = () => { const a = useAuth(); return DEMO || a.profile?.role === "teacher"; };

export default function LectureVideos({ lectureKey, title = "Videos from your teacher" }) {
  const { data } = useAdminData(() => listVideos(lectureKey), [lectureKey]);
  const teacher = useIsTeacher();
  const [cur, setCur] = useState(0);
  const vids = data || [];
  if (!vids.length && !teacher) return null;
  const v = vids[Math.min(cur, vids.length - 1)];
  return (
    <section className="card stack lv-sec" id="teacher-videos" aria-label={title}>
      <div className="row"><Video size={20} color="var(--brand)" /><h2 className="grow" style={{ fontSize: "1.2rem" }}>{title}</h2>{vids.length > 0 && <span className="chip">{vids.length}</span>}</div>
      {!vids.length && <p className="small muted" style={{ margin: 0 }}>No videos for this lecture yet. As a teacher you can add YouTube links or upload lecture recordings.</p>}
      {v && (
        <>
          <VideoPlayer key={v.id} url={v.url} title={v.title} />
          <div><b>{v.title}</b>{v.note && <p className="small muted" style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{v.note}</p>}</div>
          {vids.length > 1 && (
            <ol className="lv-list">{vids.map((x, i) => (
              <li key={x.id}><button className={`lv-item${x.id === v.id ? " on" : ""}`} onClick={() => setCur(i)} aria-current={x.id === v.id}><PlayCircle size={16} /> <span>{x.title}</span></button></li>
            ))}</ol>
          )}
        </>
      )}
      {teacher && <a className="btn sm" href={`#/teacher/videos/${encodeURIComponent(lectureKey)}`} style={{ width: "fit-content" }}><Plus size={15} /> {vids.length ? "Manage videos" : "Add a video"} for this lecture</a>}
    </section>
  );
}
