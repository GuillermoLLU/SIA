export const RECURRENCIA = 'recurrence';
export const ANTECEDENTES = 'background';
// los nombres de los campos de la ventana
export const CAMPOS = { centro: 'rel:center', modulo: 'rel:module', palabras: 'rel:q', periodo: 'rel:days', elegida: 'rel:pick', padre: 'rel:parent' };
// lo que cambia de un paso a otro
export const PASOS = {
  recurrence: { numero: 1, nombre: 'Recurrencia', titulo: 'Buscar recurrencia', lista: 'Incidencias abiertas que pueden ser del mismo problema', ninguna: 'Ninguna otra abierta',
    confirmar: 'Confirmar la recurrencia', etiqueta: 'RECURRENCIA' },
  background: { numero: 2, nombre: 'Antecedentes', titulo: 'Buscar antecedentes', lista: 'Incidencias resueltas o cerradas que pueden ser del mismo problema', ninguna: 'Ninguna resuelta ni cerrada',
    confirmar: 'Confirmar los antecedentes', etiqueta: 'ANTECEDENTES' },
};
export const PERIODO = { 7: 'La última semana', 30: 'El último mes', 90: 'Los últimos 3 meses' };
export const PAPEL = { padre: 'Padre', seUne: 'Se une como hija', dentro: 'Ya es del grupo' };
export const HECHAS = new Set(['RESOLVED', 'CLOSED']);
export const ULTIMAS_NOTAS = 3;
// la pausa al escribir las palabras clave antes de buscar
export const PAUSA_MS = 350;
export const VENTANA = '[data-marca="ventana-de-relaciones"]';
export const SIN_RECURRENCIA = 'Nota de recurrencia añadida: sin recurrencia.';
export const SIN_ANTECEDENTES = 'Nota de antecedentes añadida: sin antecedentes.';
export const LOS_DEL_GRUPO = 'Antecedentes del grupo anotados.';
