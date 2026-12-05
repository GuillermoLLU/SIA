import { cifrasDeIa } from '../compartido/ayudantes-ia.js';
import { mttrDe } from '../compartido/ayudantes-mttr.js';

export const cifrasDe = (t, l) => {
  const b = mttrDe(t.m, l), s = cifrasDeIa(l, t.m.C), r = l.filter(t.solved).length;
  return { inc: { n: l.length, r, v: l.length ? r / l.length : null }, mttr: { n: b.n, v: b.mttr }, sla: { n: l.length, v: t.m.stats(l).sla }, ia: { n: s.n, v: s.share }, iqa: { n: l.length, v: null } };
};
