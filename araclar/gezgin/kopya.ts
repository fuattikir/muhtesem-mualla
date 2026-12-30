/** Dünyanın bağımsız kopyası; bölümün değişmeyen verisi paylaşılır. */
export const kopya = <T extends { b: unknown }>(d: T): T => {
  const M = new Map<object, object>(), sabit = (o: unknown) => { if (o && typeof o === 'object' && !M.has(o)) { M.set(o, o); for (const v of Object.values(o)) sabit(v); } }; sabit(d.b);
  const k = (o: any): any => { if (!o || typeof o !== 'object') return o; const v = M.get(o); if (v) return v; if (Array.isArray(o)) { const a: any[] = new Array(o.length); M.set(o, a); for (let i = 0; i < o.length; i++) a[i] = k(o[i]); return a; } if (o instanceof Map) { const m = new Map(); M.set(o, m); for (const [x, y] of o) m.set(k(x), k(y)); return m; } if (o instanceof Set) { const s = new Set(); M.set(o, s); for (const x of o) s.add(k(x)); return s; } const n = Object.create(Object.getPrototypeOf(o)); M.set(o, n); for (const p of Object.keys(o)) n[p] = k(o[p]); return n; };
  return k(d);
};
