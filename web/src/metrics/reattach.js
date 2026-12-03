import { TAREAS } from './tareas.js';

export const phasesOf = ({ task }, busy) => (!busy && Object.hasOwn(TAREAS, task) ? TAREAS[task] : null);
