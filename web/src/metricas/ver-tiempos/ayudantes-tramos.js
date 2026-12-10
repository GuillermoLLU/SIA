export const recuento = () => ({ escd: [0, 0, 0, 0, 0], plain: [0, 0, 0, 0], out: { previous: 0, bad: 0, jiraOpen: 0, early: 0, none: 0 }, nEsc: 0, nPlain: 0 });

export const acumular = (suma, tramos) => tramos.forEach((x, k) => { suma[k] += x; });

const medias = (suma, n) => suma.map((x) => (n ? x / n : null));

export const resultado = (r) => ({ esc: { n: r.nEsc, out: r.out, seg: medias(r.escd, r.nEsc) }, plain: { n: r.nPlain, seg: medias(r.plain, r.nPlain) } });

export const hastaEscalar = (C, i, the) => ((C.hQ?.[i] ?? -1) >= 0 ? [C.hQ[i], C.hI[i], C.hPc[i], C.hPo[i]] : [the, 0, 0, 0]);

export const desdeLaUltima = (m, i) => Math.max(m.SNAP - (m.C.lm?.[i] >= 0 ? m.C.lm[i] : m.SNAP), 0);
