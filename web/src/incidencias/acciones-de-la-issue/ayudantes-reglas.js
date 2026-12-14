import { MOTIVO, TERCERO } from '../compartido/constantes.js';
import { DE_HABLAR_CON_EL_CENTRO, GRUPOS_DEL_MENU } from './constantes.js';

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
