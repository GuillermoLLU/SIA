// Coger una issue y empezar a trabajarla, en Remedy (dominio puro). Son dos
// pasos, para que el histórico diga quién la tiene y cuándo se empezó:
// - coger (la siguiente de la cola o quedársela): pasa a nombre de quien la
//   coge, sin cambiar de estado (Asignada sigue Asignada);
// - empezar: la nota [SITUACION INICIAL] es la primera actuación, y con ella
//   una Asignada pasa a En curso.
import { sameName } from './desk.js';

// La etiqueta de la nota con la que se empieza
export const START_TAG = 'SITUACION INICIAL';

// Coger → los campos de Remedy que cambian, o null si ya es suya
export const takeValues = (issue, name) => (sameName(issue.assignee, name) ? null : { Assignee: name });

// Empezar → los cambios de Remedy, uno tras otro, o [] si no estaba Asignada. En
// curso es de alguien: si aún no tiene responsable en Remedy, primero pasa a quien
// empieza (como al coger) y después a En curso, para que el histórico lo cuente así.
export const startSteps = (issue, name) => {
  if (issue.status !== 'ASSIGNED') return [];
  return [...(issue.assignee ? [] : [{ Assignee: name }]), { Status: 'In Progress' }];
};
