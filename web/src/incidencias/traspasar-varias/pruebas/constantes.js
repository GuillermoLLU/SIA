import { issue } from './ayudantes-issues.js';

export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input name="to" data-marca="campo-de-fuera" /><form data-act-form="otra"></form><button type="button" data-tv-mode="team" data-marca="opcion-de-fuera">Fuera</button></div>';
export const COMPANEROS = [
  { id: 'u1', name: 'Ana <SGA>', groups: ['SGA'] },
  { id: 'u2', name: 'Luis', groups: ['sga', ' SISU '] },
  { id: 'u3', name: 'Dani' },
];
export const EN_CURSO_SGA = issue('INC1', 'IN_PROGRESS', false);
export const ASIGNADA_SISU = issue('INC2', 'ASSIGNED', true);
export const ESCALADA_SGA = issue('INC3', 'PENDING', false);
export const ESCALADA_SISU = issue('INC4', 'PENDING', true);
export const RESUELTA = issue('INC5', 'RESOLVED', false);
export const SIN_COGER = issue('INC6', 'IN_PROGRESS', false, false);
export const DESK = [EN_CURSO_SGA, ASIGNADA_SISU, ESCALADA_SGA, ESCALADA_SISU, RESUELTA, SIN_COGER];
export const AVISO_EQUIPO_DOS = 'Traspaso de 2 issues a Telecomunicaciones anotado en Seguimiento. Pendiente el traspaso en Remedy: aún no está integrado.';
export const PREFIJO_TELECO = 'Traspasada a Telecomunicaciones: ';
export const REMEDY = ' Pendiente el traspaso en Remedy: aún no está integrado.';
