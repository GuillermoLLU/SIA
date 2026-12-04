import { DE_HABLAR_CON_EL_CENTRO, GRUPOS_DEL_MENU, MOTIVO, TERCERO } from './constantes.js';

export const accionesDe = (issue, mia) => [
  ...(issue.status === 'PENDING' ? ['chase', ...(mia ? [] : ['reassign'])] : ['resolve', 'escalate', ...DE_HABLAR_CON_EL_CENTRO]),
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

export const cuando = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} ${s.slice(11, 16)}` : '—');

const diasQuieta = (issue, ahora) => Math.max(0, Math.floor((ahora - new Date(issue.modified.replace(' ', 'T'))) / 86400000));

const nivel = (dias) => (dias >= 7 ? 'late' : dias >= 3 ? 'slow' : 'ok');

export const quietud = (issue, ahora) => {
  const dias = diasQuieta(issue, ahora);
  return { nivel: nivel(dias), texto: `${dias} ${dias === 1 ? 'día' : 'días'}` };
};
