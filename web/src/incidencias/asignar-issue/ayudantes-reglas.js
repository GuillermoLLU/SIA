import { ESA_PERSONA } from './constantes.js';

export const nombreDe = (equipo, id) => equipo.find((persona) => persona.id === id)?.name || ESA_PERSONA;

export const asignadaA = (nombre) => `Asignada a ${nombre}: ya está en su mesa.`;
