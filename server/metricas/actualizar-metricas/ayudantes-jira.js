import { CAMPO_DE_EQUIPO, enHoraDeMadrid } from '../../shared/jira-rest.js';
import { saltosDe } from './ayudantes-saltos.js';

export const falla = (mensaje, estado = 503) => Object.assign(new Error(mensaje), { status: estado });

export const ticketDe = (clave, campos = {}, historial) => ({
  key: clave, created: enHoraDeMadrid(campos.created), resolved: enHoraDeMadrid(campos.resolutiondate), status: campos.status?.name || '',
  team: campos[CAMPO_DE_EQUIPO]?.displayName || campos[CAMPO_DE_EQUIPO]?.name || '',
  moves: historial ? saltosDe(historial).length : null, hops: historial ? saltosDe(historial) : null,
});

export const conCambios = (conHistorial) => (conHistorial ? '&expand=changelog' : '');

export const trozos = (lista, tamano) => Array.from({ length: Math.ceil(lista.length / tamano) }, (_, n) => lista.slice(n * tamano, (n + 1) * tamano));
