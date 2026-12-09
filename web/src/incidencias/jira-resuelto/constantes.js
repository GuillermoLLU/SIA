export const FORMULARIO = '[data-act-form="jira-resuelto"]';
// las dos ventanas: establecer el diagnóstico (la causa, propuesta con lo que dice el Jira) y reabrir el escalado
export const MODOS = {
  diagnose: {
    titulo: 'Establecer diagnóstico', ok: 'Guardar diagnóstico', etiqueta: 'Diagnóstico: la causa del problema', filas: 7, campo: 'text', ruta: 'diagnose',
    nota: 'Queda como nota [DIAGNOSTICO] en Seguimiento y en Remedy, y la incidencia vuelve a En curso.', falta: 'Falta: el diagnóstico.',
  },
  reopen: {
    titulo: 'Reabrir escalado', ok: 'Reabrir', etiqueta: 'Por qué no convence la solución', filas: 6, campo: 'reason', ruta: 'reopen',
    nota: 'En Remedy queda la nota [ACTUALIZAR ESCALADO] con el motivo; con el Sandbox, además, el Jira vuelve a un estado abierto y se le comenta.', falta: 'Falta: por qué no convence la solución.',
  },
};
export const SIN_JIRA = 'No se ha podido leer su Jira.';
export const NO_SE_HIZO = 'No se ha hecho: ';
