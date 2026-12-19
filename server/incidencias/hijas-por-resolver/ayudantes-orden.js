import { CRITICIDAD } from '../compartido/constantes.js';

export const porCriticidadYEdad = (a, b) => (CRITICIDAD[b.priority] ?? 0) - (CRITICIDAD[a.priority] ?? 0) || a.reported.localeCompare(b.reported) || a.id.localeCompare(b.id);
