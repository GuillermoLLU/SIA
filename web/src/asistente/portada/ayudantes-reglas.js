import { MAX_PREGUNTA } from './constantes.js';

export const saludoA = (nombre) => `Hola, ${nombre.trimStart().split(/\s+/)[0]}.`;

export const sePasa = (pregunta) => pregunta.length > MAX_PREGUNTA;

export const envia = ({ key, shiftKey, isComposing }) => key === 'Enter' && !shiftKey && !isComposing;
