// Runs SQL in the browser with alasql (loaded only when an SQL lesson needs it).
// Each run uses a fresh database built from the lesson's setup script.
let lib = null;
export async function loadSql() {
  if (!lib) lib = (await import("alasql")).default;
  return lib;
}

// Split on semicolons that end a statement (no semicolons inside our sample data).
const statements = (sql) => sql.split(";").map((s) => s.trim()).filter(Boolean);

export async function runSql(setup, query) {
  const alasql = await loadSql();
  const db = new alasql.Database();
  try {
    for (const st of statements(setup || "")) db.exec(st);
    let last = null;
    let changed = null;
    for (const st of statements(query)) {
      const r = db.exec(st);
      if (Array.isArray(r)) last = r; else changed = r;
    }
    return { rows: last, changed, error: null };
  } catch (e) {
    return { rows: null, error: String(e.message || e) };
  }
}

// Compare two result sets (order matters only when `ordered`).
export function sameRows(a, b, ordered) {
  if (!a || !b || a.length !== b.length) return false;
  const norm = (r) => JSON.stringify(Object.values(r).map((v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)));
  const x = a.map(norm), y = b.map(norm);
  if (!ordered) { x.sort(); y.sort(); }
  return x.every((v, i) => v === y[i]);
}
