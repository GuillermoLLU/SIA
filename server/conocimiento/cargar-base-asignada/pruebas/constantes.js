import { FILAS_ASIGNADAS } from '../../compartido/pruebas/constantes.js';

export const HUERFANA = { key: 'huerfana', name: 'SIA · borrada@sia.test', owner: false, perms: { lab: false, admin: false, links: true } };
export const EN_USO = '[sia] base de conocimiento en uso: Base SIA';
export const FILA_SIN_PROYECTOS = { ...FILAS_ASIGNADAS[0], group_name: null, group_token: null, power_key: null };
