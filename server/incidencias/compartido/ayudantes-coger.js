import { mismoNombre } from './ayudantes-nombre.js';

// Coger una issue la pasa en Remedy a nombre de quien la coge, sin cambiar su estado (una Asignada sigue Asignada: la
// pasa a En curso la nota de situación inicial); si ya lleva su nombre, no hay nada que cambiar
export const aSuNombre = (issue, nombre) => (mismoNombre(issue.assignee, nombre) ? null : { Assignee: nombre });
