export const origenDe = (issue) => (issue.sisu ? 'SISU' : 'SGA');

const normalizar = (nombre) => (nombre || '').trim().toUpperCase();

export const conoceElOrigen = (grupos, issue) => !Array.isArray(grupos) || grupos.some((grupo) => normalizar(grupo) === origenDe(issue));
