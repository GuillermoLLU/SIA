import { esMia } from '../compartido/es-mia.js';

const deDondeViene = (traspaso) => ({ from: traspaso.from_name, at: traspaso.happened_at, reason: traspaso.reason });

export const mesaDe = (issues, yo, cogidas, traspasos) => {
  const mias = new Set(cogidas.filter((cogida) => cogida.user_id === yo.id).map((cogida) => cogida.issue_id));
  const traspasadas = new Map(traspasos.map((traspaso) => [traspaso.issue_id, deDondeViene(traspaso)]));
  return issues.filter((issue) => esMia(issue, yo, cogidas))
    .map((issue) => ({ ...issue, claimed: mias.has(issue.id), ...(traspasadas.has(issue.id) && { transferred: traspasadas.get(issue.id) }) }));
};
