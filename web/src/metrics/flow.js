export const resolvedAt = (m) => (i) => (!m.OPEN[i] && m.C.res[i] >= 0 ? m.C.res[i] : null);
export const startedAt = (m) => (i) => (m.C.ip[i] >= 0 ? m.C.rep[i] + m.C.ip[i] : null);
