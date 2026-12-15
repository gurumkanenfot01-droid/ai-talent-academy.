// Small fallbacks so the app (and the PDF reader) work on older iPhones/iPads.
// Safari added these late: .at() in iOS 15.4, structuredClone in 15.4, Promise.withResolvers in 17.4.
for (const C of [Array, String, Int8Array, Uint8Array, Float32Array, Float64Array]) {
  if (C && !C.prototype.at) Object.defineProperty(C.prototype, "at", { configurable: true, writable: true, value(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return n < 0 || n >= this.length ? undefined : this[n]; } });
}
if (typeof Promise.withResolvers !== "function") {
  Promise.withResolvers = function () { let resolve, reject; const promise = new this((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
}
if (typeof globalThis.structuredClone !== "function") {
  const clone = (v, seen = new Map()) => {
    if (v === null || typeof v !== "object") return v;
    if (seen.has(v)) return seen.get(v);
    if (v instanceof Date) return new Date(v.getTime());
    if (v instanceof RegExp) return new RegExp(v.source, v.flags);
    if (ArrayBuffer.isView(v)) return v.slice ? v.slice() : new v.constructor(v);
    if (v instanceof ArrayBuffer) return v.slice(0);
    if (v instanceof Map) { const m = new Map(); seen.set(v, m); v.forEach((x, k) => m.set(clone(k, seen), clone(x, seen))); return m; }
    if (v instanceof Set) { const s = new Set(); seen.set(v, s); v.forEach((x) => s.add(clone(x, seen))); return s; }
    const out = Array.isArray(v) ? [] : {}; seen.set(v, out);
    for (const k of Object.keys(v)) out[k] = clone(v[k], seen);
    return out;
  };
  globalThis.structuredClone = (v) => clone(v);
}
