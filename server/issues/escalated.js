// Lo escalado desde SIA, hasta que SIA escriba en Remedy: al confirmar un escalado se guarda en la BBDD local
// (drafts.js) cómo queda la incidencia (Pendiente, con el motivo «Acc. de proveedor externo», y el nº de ticket de
// proveedor externo con su etiqueta), y la foto se lee con eso encima: la mesa, el detalle, la búsqueda y el Backlog
// la ven escalada. En cuanto se carga una foto posterior al escalado, manda Remedy (lo de aquí ya no se aplica).

import { madrid } from '../metrics/jira.js';

export const PENDING_REASON = 'Acc. de proveedor externo';
// El estado como lo escribe Remedy en el historial (changes), para el cambio que añade el escalado.
const REMEDY_STATUS = { ASSIGNED: 'Assigned', IN_PROGRESS: 'In Progress', PENDING: 'Pending', RESOLVED: 'Resolved', CLOSED: 'Closed' };

// Lo que se guarda al escalar → { at, pending, reason, vendor, from }. issue: la de la foto; fields: cleanEscalate.
// Una Resuelta escalada por la causa raíz sigue Resuelta (solo lleva el ticket); unir a un escalado, también Pendiente.
// from: el estado del que sale, como en el historial de Remedy.
export const markOf = (issue, fields, at) => ({
  at,
  pending: fields.mode === 'link' || issue.status !== 'RESOLVED',
  reason: PENDING_REASON,
  vendor: String(fields.vendorTicket || '').trim(),
  from: issue.changes?.at(-1)?.[2] || REMEDY_STATUS[issue.status] || issue.status || '',
});

// La foto con lo escalado encima. snap: { taken, issues }; marks: Map issue → markOf. Solo se aplica lo escalado
// después de la hora de la foto (taken): una foto más nueva ya trae lo que diga Remedy.
export const applyEscalated = (snap, marks) => {
  if (!marks?.size) return snap;
  const issues = snap.issues.map((i) => {
    const m = marks.get(i.id);
    if (!m || (snap.taken && snap.taken >= m.at)) return i;
    // a Pendiente: también en el historial (changes, a la hora de Madrid, como los de Remedy) y como último cambio
    const minute = madrid(m.at).slice(0, 16);
    const moved = m.pending ? { status: 'PENDING', reason: m.reason, modified: minute, changes: [...(i.changes || []), [minute, m.from || '', REMEDY_STATUS.PENDING]] } : {};
    return { ...i, ...moved, ...(m.vendor ? { vendorTicket: m.vendor } : {}), escalatedInSia: m.at };
  });
  return { ...snap, issues };
};

// La fuente de la foto (source.js) con lo escalado encima. store: drafts.js (escalated()), o null si no hay BBDD.
export const withEscalated = (source, store) => ({
  ...source,
  load: () => {
    let marks = null;
    try { marks = store?.escalated(); } catch { marks = null; }   // sin BBDD, la foto tal cual
    return applyEscalated(source.load(), marks);
  },
});
