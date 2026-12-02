import { FILAS_ASIGNADAS, GESTORA } from '../../compartido/pruebas/constantes.js';

export const GESTORA_CON_ID = { ...GESTORA, id: '99999999-9999-4999-8999-999999999999' };
export const EN_USO = '[sia] base de conocimiento en uso: Base SIA';
export const ESPERA_MS = 5_000;
export const SONDEO_MS = 50;
export const FILA_SIN_PROYECTOS = { ...FILAS_ASIGNADAS[0], group_name: null, group_token: null, power_key: null };
