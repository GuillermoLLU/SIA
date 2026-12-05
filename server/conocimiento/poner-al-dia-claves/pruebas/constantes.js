import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';

export const SIN_VISTAS_DE_LA_BASE = [
  ['sin vistas de la base', [{ ...ANA, views: ['chat', 'people'] }]],
  ['sin ninguna vista', [{ ...ANA, views: [] }]],
  ['con Administración, que usa la del dueño', [{ ...ANA, views: ['admin', 'links', 'lab'] }]],
  ['sin acceso', [{ ...ANA, active: false }]],
  ['si ya no está en el equipo', [LUIS]],
];
export const ALTA = { email: 'ana@sia.test', name: 'Ana', password: 'clave-de-prueba' };
