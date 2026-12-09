import { MOTIVO } from '../compartido/constantes.js';
import { DE_HABLAR_CON_EL_CENTRO, GRUPOS_DEL_MENU, TERCERO } from './constantes.js';

// Con el Jira de su escalado ya resuelto (issue.jira, lo que sabe el vigía) no hay nada que reclamar: establecer el
// diagnóstico o, si la solución no convence, reabrirlo (si es mía)
export const jiraResuelto = (issue) => issue.status === 'PENDING' && issue.jira?.state === 'resolved';
const deUnaPendiente = (issue, mia) => {
  if (jiraResuelto(issue)) return mia ? ['diagnose', 'reopen'] : ['reassign'];
  return ['chase', ...(mia ? [] : ['reassign'])];
};

export const accionesDe = (issue, mia) => [
  ...(issue.status === 'PENDING' ? deUnaPendiente(issue, mia) : ['resolve', 'escalate', ...DE_HABLAR_CON_EL_CENTRO]),
  ...(issue.status !== 'PENDING' && issue.priority === 'CRITICAL' ? ['warroom'] : []),
  ...(mia && issue.status !== 'PENDING' ? ['split'] : []),
  ...(mia ? ['transfer'] : []),
  ...(mia && issue.status !== 'PENDING' ? ['release'] : []),
];

export const gruposDelMenu = (claves) => GRUPOS_DEL_MENU.map((grupo) => claves.filter((clave) => grupo.includes(clave))).filter((grupo) => grupo.length);

export const escaladaA = (issue) => {
  const tercero = TERCERO[issue.reason];
  const motivo = MOTIVO[issue.reason];
  return tercero ? `Escalada a ${tercero}` : motivo && motivo !== 'Escalada' ? `Escalada · ${motivo}` : 'Escalada';
};

export const pendienteDesde = (issue) => {
  const ultimo = [...issue.changes].reverse().find(([, , a]) => /^pending$/i.test(a));
  return ultimo ? ultimo[0] : issue.modified;
};

const diasQuieta = (issue, ahora) => Math.max(0, Math.floor((ahora - new Date(issue.modified.replace(' ', 'T'))) / 86400000));

const nivel = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (issue, ahora) => {
  const dias = diasQuieta(issue, ahora);
  return { nivel: nivel(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};
