// Grading for live Pathway tasks. Every tool returns { score 0..1, parts: [...] }.

// Does the text mention a key point? `any` holds words or /regex/ strings.
export function hits(text, point) {
  const t = (text || "").toLowerCase();
  return point.any.some((w) => {
    const re = /^\/(.+)\/([a-z]*)$/.exec(w); // "/pattern/flags" means a regular expression
    return re ? new RegExp(re[1], re[2] || "i").test(text || "") : t.includes(w.toLowerCase());
  });
}

export function gradeWriting(text, points = [], minChars = 100, need) {
  const len = (text || "").trim().length;
  const found = points.map((p) => ({ ...p, ok: hits(text, p) }));
  need = Math.min(points.length, need || points.length);
  const cover = points.length ? Math.min(1, found.filter((p) => p.ok).length / Math.max(1, need)) : 1;
  const lengthOk = len >= minChars;
  return { len, lengthOk, found, score: (lengthOk ? 0.25 : 0.25 * Math.min(1, len / minChars)) + 0.75 * cover };
}

// 5-point preference: -2 strongly A, -1 slightly A, 0 tie, 1 slightly B, 2 strongly B.
export const SCALE = [[-2, "Strongly prefer A"], [-1, "Slightly prefer A"], [0, "Tie"], [1, "Slightly prefer B"], [2, "Strongly prefer B"]];
export const scaleName = (v) => SCALE.find((s) => s[0] === v)?.[1] || "—";
export function gradePref(choice, ans) {
  if (choice === ans.best) return 1;
  if ((ans.accept || []).includes(choice)) return 0.85;
  if (Math.sign(choice) === Math.sign(ans.best) && choice !== 0) return 0.6;
  return 0;
}

export function grade(task, r) {
  const writing = gradeWriting(r.text, task.points, task.minChars ?? 100, task.need);
  if (task.tool === "compare") {
    const pref = gradePref(r.pref, task.answer);
    return { score: 0.55 * pref + 0.45 * writing.score, pref, writing };
  }
  if (task.tool === "rate") {
    const dims = task.dims.map((d) => { const v = r.dims?.[d.id]; return { ...d, v, ok: v === d.answer ? 1 : Math.abs((v ?? 9) - d.answer) === 1 ? 0.5 : 0 }; });
    const dimScore = dims.reduce((a, d) => a + d.ok, 0) / dims.length;
    const overall = r.overall === task.overall ? 1 : Math.abs((r.overall ?? 9) - task.overall) === 1 ? 0.6 : 0;
    return { score: 0.55 * dimScore + 0.2 * overall + 0.25 * writing.score, dims, overall, writing };
  }
  if (task.tool === "rubric") {
    const items = task.rubric.map((it, i) => ({ ...it, v: r.rubric?.[i], ok: r.rubric?.[i] === it.met }));
    const acc = items.filter((x) => x.ok).length / items.length;
    return { score: 0.7 * acc + 0.3 * writing.score, items, writing };
  }
  // interview and rewrite are judged on the writing alone
  return { score: writing.score, writing };
}

export const PASS = 0.7;
