export const FASES = [
  { id: 'prepare', label: 'Preparar el conector de Snowflake', usual: 5 },
  { id: 'connect', label: 'Conectar con Snowflake', usual: 5 },
  { id: 'download', label: 'Sincronizando nuevas y modificadas', usual: 10 },
  { id: 'compute', label: 'Recalcular el informe', usual: 35 },
  { id: 'jira', label: 'Traer los tickets de Jira', usual: 10, unit: 'tickets' },
];
export const DETALLE = {
  prepare: 'Cargando el conector: la primera vez tras arrancar SIA puede tardar un poco.',
  connect: 'Si se abre el navegador, entra con tu cuenta de Inditex.',
};
export const FIN_MS = 450;
export const CIFRAS = new Intl.NumberFormat('es-ES');
export const CANCELAR = 'Cancelar';
export const CANCELANDO = 'Cancelando…';
export const SIN_CANCELAR = { cancelled: false };
export const ABRIENDO = 'Abriendo las métricas con los datos nuevos…';
export const HECHO = 'Hecho';
export const COMPROBANDO = 'Comprobando…';
