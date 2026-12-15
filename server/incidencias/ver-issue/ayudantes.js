import { claveDe } from '../compartido/ayudantes-notas.js';
import { ultimaDeCada } from '../compartido/notas-del-metodo.js';

export const quienLaTiene = (cogidas, id) => {
  const cogida = cogidas.find((fila) => fila.issue_id === id);
  return cogida ? { id: cogida.user_id, name: cogida.user_name, at: cogida.claimed_at } : null;
};

export const esNueva = (issue, notas, familia) => !familia && Object.keys(ultimaDeCada(issue.worklog)).length === 0 && !notas.some((nota) => claveDe(`[${nota.tag}]`));
