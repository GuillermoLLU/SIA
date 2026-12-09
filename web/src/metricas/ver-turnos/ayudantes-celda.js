export const celda = (t, st, [, f, v, mejor]) => (t.m.CMP() ? t.ch.diff(st[0], st[1], f, v, mejor) : (st[t.m.CO()[0]].n ? f(st[t.m.CO()[0]]) : '—'));
