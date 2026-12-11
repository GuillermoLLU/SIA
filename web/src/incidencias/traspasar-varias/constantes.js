export const EQUIPOS = [
  { id: 'ays-sga', name: 'AYS SOPORTE · SGA', group: 'Soporte' },
  { id: 'ays-sisu', name: 'AYS SOPORTE · SISU', group: 'Soporte' },
  { id: 'n1-indra', name: 'Soporte ECOM N1 · Indra', group: 'Soporte' },
  { id: 'n1-tsys', name: 'Soporte ECOM N1 · T-Systems', group: 'Soporte' },
  { id: 'teleco', name: 'Telecomunicaciones', group: 'Otros equipos' },
  { id: 'sistemas', name: 'Sistemas (APL, WAS, DB2)', group: 'Otros equipos' },
  { id: 'maestros', name: 'Maestros', group: 'Otros equipos' },
  { id: 'operaciones', name: 'Operaciones / Implantaciones', group: 'Otros equipos' },
  { id: 'mant', name: 'Mantenimiento del centro', group: 'Otros equipos' },
];
export const EN_CURSO = new Set(['ASSIGNED', 'IN_PROGRESS']);
export const PENDIENTE = 'PENDING';
export const MAXIMO_DEL_MOTIVO = 4000;
export const FORMULARIO = '[data-act-form="transfer-many"]';
export const NADIE = 'No hay más compañeros en Issues';
export const SIN_MARCAR = 'Marca al menos una issue.';
export const MOTIVO_DE_MAS = 'El motivo admite hasta 4.000 caracteres.';
export const NO_SE_ABRIO = 'No se ha podido abrir el traspaso: ';
export const NO_SE_TRASPASO = 'No se ha traspasado: ';
export const PENDIENTE_EN_REMEDY = 'Pendiente el traspaso en Remedy: aún no está integrado.';
