import { cuandoIso } from '../compartido/ayudantes-fechas.js';
import { EN_CURSO, PENDIENTE, RESUELTA } from './constantes.js';

export const enCursoDe = (mesa) => mesa.filter((i) => EN_CURSO.has(i.status)).sort((a, b) => a.reported.localeCompare(b.reported));

export const pendientesDe = (mesa) => mesa.filter((i) => i.status === PENDIENTE).sort((a, b) => a.modified.localeCompare(b.modified));

export const resueltasDe = (mesa) => mesa.filter((i) => i.status === RESUELTA).sort((a, b) => b.resolved.localeCompare(a.resolved));

export const hayQueRepintar = (nuevos, viejos, ahora, antes) => JSON.stringify(nuevos) !== JSON.stringify(viejos) || ahora.getMinutes() !== antes.getMinutes();

export const deCuandoEs = (tomada, ahora) => ({ date: cuandoIso(tomada), stale: new Date(tomada).toDateString() !== ahora.toDateString() });
