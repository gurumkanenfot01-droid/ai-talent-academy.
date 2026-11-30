// Certificate data + drawing on a canvas (downloadable as PNG).
import { PARTS, SKILLS, PY_PARTS, PY_MODULES } from "../data/catalog.js";
import { partResult, overall } from "./store.js";
import { QA } from "../bootcamp/qa.js";
import { missionStats } from "../bootcamp/missions.js";

// 7-Day Bootcamp: a day is complete when read and 70% of its task bank is right.
function bootcampCert(st) {
  const days = [1, 2, 3, 4, 5, 6, 7].map((n) => { const qa = QA[n] || []; const right = qa.filter((_, i) => st.path?.[`boot:${n}:q${i}`] === 1).length; const read = st.path?.[`boot:${n}:read`]; return { right, total: qa.length, read, done: missionStats(st, n).done || (!!read && qa.length > 0 && right / qa.length >= 0.7) }; });
  const right = days.reduce((a, d) => a + d.right, 0), total = days.reduce((a, d) => a + d.total, 0);
  const t = Math.max(0, ...days.map((d) => (typeof d.read === "number" ? d.read : 0)));
  const quiz = [1, 2, 3, 4, 5, 6, 7].map((n) => missionStats(st, n).quizBest).filter((x) => x != null);
  const score = Math.max(total ? right / total : 0, quiz.length ? quiz.reduce((a, x) => a + x, 0) / quiz.length : 0);
  return { key: "bootcamp", title: "AI Training Roles: 7-Day Bootcamp", subtitle: "7 daily missions: AI training, skills, CV, LinkedIn, setup, accounts and interviews", unlocked: days.every((d) => d.done), progress: days.filter((d) => d.done).length / 7, score, date: t ? new Date(t) : new Date(), color: "#2563EB", major: true };
}

// The certificate code. With an account it includes the account id, so two people with the same name never share a code.
// Week 2 missions (days 8–14)
function week2Cert(st) {
  const days = [8, 9, 10, 11, 12, 13, 14].map((n) => missionStats(st, n));
  const quiz = days.map((d) => d.quizBest).filter((x) => x != null);
  const t = Math.max(0, ...[8, 9, 10, 11, 12, 13, 14].map((n) => Number(st.path?.[`boot:${n}:hw0`]) || 0));
  return { key: "week2", title: "AI Trainer: Advanced Missions (Week 2)", subtitle: "Advanced rating, rubrics, fact-checking, code & STEM checks, safety and quality", unlocked: days.every((d) => d.done), progress: days.filter((d) => d.done).length / 7, score: quiz.length ? quiz.reduce((a, x) => a + x, 0) / quiz.length : 0, date: t ? new Date(t) : new Date(), color: "#7C3AED", major: true };
}

function certId(name, key, userId = "") {
  let h = 2166136261;
  for (const ch of `${userId ? `${userId}|` : ""}${name}|${key}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return "ATA-" + (h >>> 0).toString(36).toUpperCase().padStart(7, "0");
}

// Date a part was completed = latest task time in it.
function completedAt(skills, st) {
  let t = 0;
  for (const s of skills) for (const task of s.tasks) t = Math.max(t, st.tasks[task.id]?.at || 0);
  return t ? new Date(t) : new Date();
}

export function certificateList(st, name, userId = "") {
  const color = (p) => getComputedStyle(document.documentElement).getPropertyValue(`--c-${p.color}`).trim() || "#0E8C83";
  const pyList = PY_PARTS.map((p) => {
    const r = partResult(p, st);
    return { key: p.id, course: "python", title: `Python: ${p.title}`, subtitle: `Python course · Part ${p.number} · ${p.skills.length} modules`, unlocked: r.complete, progress: r.passed / r.total, score: r.score, date: completedAt(p.skills, st), color: color(p) };
  });
  const po = overall(st, PY_MODULES);
  pyList.push({ key: "python-all", course: "python", title: "Python Programming", subtitle: `Python course · all ${PY_MODULES.length} modules so far`, unlocked: po.passed === po.total, progress: po.passed / po.total, score: po.score, date: completedAt(PY_MODULES, st), color: "#2E73D9", major: true });
  const list = PARTS.map((p) => {
    const r = partResult(p, st);
    return { key: p.id, title: p.title, subtitle: `Part ${p.number} · ${p.skills.length} modules`, unlocked: r.complete, progress: r.passed / r.total, score: r.score, date: completedAt(p.skills, st), color: getComputedStyle(document.documentElement).getPropertyValue(`--c-${p.color}`).trim() || "#0E8C83" };
  });
  const o = overall(st);
  list.push({ key: "all", title: "AI Talent Professional", subtitle: `All ${SKILLS.length} modules`, unlocked: o.passed === o.total, progress: o.passed / o.total, score: o.score, date: completedAt(SKILLS, st), color: "#F2603F", major: true });
  return [bootcampCert(st), week2Cert(st), ...list, ...pyList].map((c) => ({ ...c, id: certId(name || "", c.key, userId) }));
}

export function drawCertificate(canvas, cert, name, qr = null) {
  const W = 1600, H = 1130;
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");
  g.fillStyle = "#FFFDF8"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#0B2545"; g.lineWidth = 18; g.strokeRect(30, 30, W - 60, H - 60);
  g.strokeStyle = cert.color; g.lineWidth = 4; g.strokeRect(62, 62, W - 124, H - 124);
  // logo
  g.save(); g.translate(W / 2, 175);
  g.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; g.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); }
  g.closePath(); g.lineWidth = 9; g.strokeStyle = "#0E8C83"; g.stroke();
  g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fillStyle = "#F2603F"; g.fill();
  g.restore();
  g.textAlign = "center";
  g.fillStyle = "#0B2545";
  g.font = "700 30px Sora, sans-serif"; g.fillText("AI TALENT ACADEMY", W / 2, 270);
  g.font = "700 64px Sora, sans-serif"; g.fillText("Certificate of Completion", W / 2, 370);
  g.fillStyle = "#56657A"; g.font = "28px Inter, sans-serif"; g.fillText("This certifies that", W / 2, 450);
  g.fillStyle = "#0B2545"; g.font = "700 76px Sora, sans-serif"; g.fillText(name || "Your Name", W / 2, 555);
  g.fillStyle = cert.color; g.fillRect(W / 2 - 220, 585, 440, 5);
  g.fillStyle = "#56657A"; g.font = "28px Inter, sans-serif"; g.fillText("has successfully completed", W / 2, 655);
  g.fillStyle = "#0B2545"; g.font = "700 48px Sora, sans-serif"; g.fillText(cert.title, W / 2, 730);
  g.fillStyle = "#56657A"; g.font = "26px Inter, sans-serif";
  g.fillText(`${cert.subtitle} · average score ${Math.round(cert.score * 100)}%`, W / 2, 785);
  g.font = "24px Inter, sans-serif"; g.textAlign = "left";
  g.fillText(`Date: ${cert.date.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}`, 140, 990);
  g.textAlign = "right"; g.fillText(`Certificate ID: ${cert.id}`, W - 140, 990);
  // verification QR code + link (only when the certificate is registered online)
  if (qr) {
    g.drawImage(qr, W / 2 - 75, 820, 150, 150);
    g.textAlign = "center"; g.fillStyle = "#56657A"; g.font = "20px Inter, sans-serif";
    g.fillText("Scan to verify", W / 2, 1000);
  }
}
