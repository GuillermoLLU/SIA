export const SOLO_DE_LECTURA = {
  CALLOK: 'Llamada atendida',
  CALLKO: 'Llamada sin respuesta',
  RESOLUTION: 'Resolución',
  REAP: 'Reapertura',
  TOOLS: 'Herramientas',
};
// el saludo de una carta en su propia línea («Hola,», «Bonjour,»)
export const SALUDO = /^[^.!?\n]{1,20},$/;
export const PLAZO_PARA_EDITAR_MS = 24 * 60 * 60 * 1000;
export const MOVIMIENTOS_FUERTES = ['transferred', 'taken', 'assigned'];
export const SIN_RESPUESTA = 'No responden.';
export const FALTAN_LAS_DE_REMEDY = 'La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.';
export const SIN_NOTAS = 'Todavía no hay notas.';
export const MOTIVO = 'Motivo';
export const LISTA = '[data-notes-list]';
export const PLEGABLE = { 'data-note-fold': '', role: 'button', tabindex: '0', 'aria-expanded': 'false' };
