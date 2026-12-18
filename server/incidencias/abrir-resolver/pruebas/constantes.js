export const CATEGORIAS = ['ALMACENAMIENTO', 'BBDD', 'BUG DEL SISTEMA', 'CIS', 'COMUNICACIONES', 'CONSULTA GENERICA', 'DATOS MAESTROS', 'ERROR CONFIGURACION', 'ERROR OPERATIVA', 'HOST',
  'INCIDENCIA NO DETECTADA', 'INTEGRACION DE SISTEMAS', 'INTERV. NO AVISADA CENTRO', 'INTERV. NO AVISADA PROVEEDOR', 'INTERV. NO AVISADA SISTEMAS', 'LEX', 'MANTENIMIENTO',
  'MEJORA FUNCIONAL', 'NO ANALIZADA', 'PLATAFORMA CLIENTE', 'RESOLUCION PREVIA INCORRECTA', 'SERVIDOR', 'SGE', 'TEC'].map((nombre) => ({ id: nombre, label: nombre }));
export const MOTIVOS = [{ id: 'sin-logs', label: 'Al ir a analizar ya no había logs' }, { id: 'sin-trazas', label: 'No hay trazas en los logs y ya no se reproduce' }];
export const PRODUCTO = { warehouse: 'AYS ES13-ILLESCAS ECOM ZARA', sga: 'ECOM ZARA ES13', system: 'EWMS', name: 'QA9-GESTIÓN' };
export const NOTAS_DE_TRABAJO = [
  { at: '2026-10-28 10:00', who: 'ANA', text: '[SITUACION INICIAL] No sale la ola' },
  { at: '2026-10-28 10:10', who: 'ANA', text: '[RECURRENCIA] Remedy: ninguna' },
  { at: '2026-10-28 10:20', who: 'ANA', text: '[ANTECEDENTES] Sin antecedentes' },
  { at: '2026-10-28 10:30', who: 'ANA', text: '[ANÁLISIS] Revisamos la cola' },
  { at: '2026-10-28 11:00', who: 'ANA', text: '[DIAGN?STICO] Cola bloqueada' },
  { at: '2026-10-28 11:05', who: 'ANA', text: '[DIAGNOSTICO] Cola bloqueada por un bulto' },
  { at: '2026-10-28 11:30', who: 'REMEDY', text: '[RESOLUTION] auto' },
];
export const RESOLUCION = { at: '2026-10-28 11:40', who: 'LUIS', text: '[RESOLUCION] Se libera el bulto' };
