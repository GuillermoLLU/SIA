import { DOS_ESCAPES_MS } from './constantes.js';

export const envia = ({ key, shiftKey, isComposing }) => key === 'Enter' && !shiftKey && !isComposing;

export const esEscape = ({ key, isComposing }) => key === 'Escape' && !isComposing;

export const seguidos = (antes, ahora) => ahora - antes <= DOS_ESCAPES_MS;

export const mensajeDe = (texto, adjuntos) => [texto.trimEnd(), ...adjuntos.map(({ ruta }) => ruta)].filter(Boolean).join('\n');

export const botonesDe = ({ mensaje, apagada, ocupada }) => ({ enviarApagado: apagada || !mensaje, enviarOculto: ocupada && !mensaje, detenerOculto: !ocupada });

export const extensionDe = (nombre) => nombre.split('.').pop().toUpperCase().slice(0, 5);

export const sinTurno = (nombre) => nombre.replace(/^\d+-/, '');
