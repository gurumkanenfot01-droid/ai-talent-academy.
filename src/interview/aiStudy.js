// The AI-written personal study guide for "Study my CV".
// Built in parallel (overview, one call per role, skills), cached on this device per CV, and merged into
// the offline guide, so the page still works fully when the AI is off.
import { useEffect, useState, useCallback, useRef } from "react";
import { aiStatus, cvStudyWithAi } from "../ai/client.js";

const KEY = "ata-cvstudy-ai-v1";
const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const save = (id, g) => { try { localStorage.setItem(KEY, JSON.stringify({ [id]: g })); } catch { /* storage full or blocked */ } };

export function useAiStudy(study, cvText) {
  const id = cvText ? hash(cvText) : null;
  const [guide, setGuide] = useState(() => (id && load()[id]) || null);
  const [state, setState] = useState({ status: "checking", msg: "" });
  const running = useRef(false);

  const start = useCallback(async () => {
    if (!study || !cvText || running.current) return;
    running.current = true;
    setState({ status: "loading", msg: "" });
    let g = { overview: null, roles: {}, skills: {} };
    const put = (fn) => { g = fn(g); setGuide(g); save(id, g); };
    const errors = [];
    const skillNames = study.skills.slice(0, 14).map((x) => x.name);
    const jobs = [
      cvStudyWithAi({ part: "overview", cv: cvText }).then((d) => put((x) => ({ ...x, overview: d }))),
      ...study.roles.slice(0, 6).map((r) => cvStudyWithAi({ part: "role", cv: cvText, role: r.title, bullets: r.bullets.map((b) => b.text) })
        .then((d) => put((x) => ({ ...x, roles: { ...x.roles, [r.key]: d } })))),
      ...(skillNames.length ? [cvStudyWithAi({ part: "skills", cv: cvText, skills: skillNames }).then((d) => put((x) => ({ ...x, skills: Object.fromEntries((d.skills || []).map((s) => [s.name.toLowerCase(), s])) })))] : []),
    ].map((p) => p.catch((e) => errors.push(e)));
    await Promise.all(jobs);
    running.current = false;
    if (errors.length === jobs.length) {
      const e = errors[0];
      setState({ status: e.status === 401 ? "signin" : "error", msg: e.message });
    } else setState({ status: errors.length ? "partial" : "ready", msg: errors[0]?.message || "" });
  }, [study, cvText, id]);

  useEffect(() => {
    let live = true;
    const cached = id && load()[id];
    setGuide(cached || null);
    aiStatus().then((s) => {
      if (!live) return;
      if (!s.enabled) return setState({ status: "off", msg: "" });
      if (cached && cached.overview) return setState({ status: "ready", msg: "" });
      start();
    });
    return () => { live = false; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setGuide(null); start(); };
  return { guide, ...state, start, reset };
}
