// Small helpers for the community area: video embeds, pictures, dates and calendar files.

// Turn a YouTube / Vimeo / Loom / Google Drive link into an embeddable player URL.
export function embedUrl(url) {
  if (!url) return null;
  let u;
  try { u = new URL(url.trim()); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
  if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
    const id = u.searchParams.get("v") || u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]+)/)?.[1];
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d+)/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  if (host === "loom.com") {
    const id = u.pathname.match(/\/(?:share|embed)\/([\w]+)/)?.[1];
    return id ? `https://www.loom.com/embed/${id}` : null;
  }
  if (host === "drive.google.com") {
    const id = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] || u.searchParams.get("id");
    return id ? `https://drive.google.com/file/d/${id}/preview` : null;
  }
  return null;
}

export const isHttpUrl = (s) => /^https?:\/\/\S+$/i.test((s || "").trim());

// Shrink a picture before saving so posts load fast (and fit in demo storage).
export function shrinkImage(file, max = 1000, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose a picture file."));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that picture."))), "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that picture.")); };
    img.src = url;
  });
}
export const blobToDataUrl = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  const units = [[60, "m"], [3600, "h"], [86400, "d"], [604800, "w"]];
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  void units;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
}

// Every date an event happens on (it can repeat weekly).
export function occurrences(events, from = new Date(0), to = new Date(8.64e15)) {
  const out = [];
  for (const e of events) {
    const start = new Date(e.starts_at);
    for (let i = 0; i <= (e.repeat_weeks || 0); i++) {
      const at = new Date(start.getTime() + i * 7 * 86400000);
      const end = new Date(at.getTime() + (e.duration_min || 60) * 60000);
      if (end >= from && at <= to) out.push({ ...e, at, end, n: i });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s) => (s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (m) => "\\" + m);

export function googleCalendarUrl(e, at = new Date(e.starts_at)) {
  const end = new Date(at.getTime() + (e.duration_min || 60) * 60000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${icsDate(at)}/${icsDate(end)}`, details: [e.description, e.link].filter(Boolean).join("\n\n") });
  if (e.repeat_weeks) p.set("recur", `RRULE:FREQ=WEEKLY;COUNT=${e.repeat_weeks + 1}`);
  if (e.link) p.set("location", e.link);
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function downloadIcs(e) {
  const at = new Date(e.starts_at);
  const end = new Date(at.getTime() + (e.duration_min || 60) * 60000);
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AI Talent Academy//Calendar//EN", "BEGIN:VEVENT",
    `UID:${e.id}@ai-talent-academy`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(at)}`, `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(e.title)}`, `DESCRIPTION:${icsText([e.description, e.link].filter(Boolean).join("\n\n"))}`,
    ...(e.link ? [`LOCATION:${icsText(e.link)}`, `URL:${e.link}`] : []),
    ...(e.repeat_weeks ? [`RRULE:FREQ=WEEKLY;COUNT=${e.repeat_weeks + 1}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  a.download = `${e.title.replace(/[^\w]+/g, "-").toLowerCase() || "event"}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
