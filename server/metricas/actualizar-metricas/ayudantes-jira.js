import { CAMPO_DE_EQUIPO, SIN_LLEGAR } from './constantes-jira.js';
import { saltosDe } from './ayudantes-saltos.js';
import { enHoraDeMadrid } from './ayudantes-hora-de-madrid.js';

export const falla = (mensaje, estado = 503) => Object.assign(new Error(mensaje), { status: estado });

export const explicar = (error) => {
  if (error.status === 401 || error.status === 403) return falla('Jira ha rechazado el token: revísalo en ⚙️ Credenciales → Jira.');
  if (SIN_LLEGAR.test(`${error?.code} ${error?.message} ${error?.cause?.code}`)) return falla('No se llega a Jira: comprueba la VPN y la URL en ⚙️ Credenciales → Jira.');
  return falla(`Jira: ${error?.message || 'error desconocido'}`);
};

export const ticketDe = (clave, campos = {}, historial = null) => ({
  key: clave, created: enHoraDeMadrid(campos.created), resolved: enHoraDeMadrid(campos.resolutiondate), status: campos.status?.name || '',
  team: campos[CAMPO_DE_EQUIPO]?.displayName || campos[CAMPO_DE_EQUIPO]?.name || '',
  moves: historial ? saltosDe(historial).length : null, hops: historial ? saltosDe(historial) : null,
});

export const conCambios = (conHistorial) => (conHistorial ? '&expand=changelog' : '');

export const respuestaMala = (respuesta) => Object.assign(new Error(`HTTP ${respuesta.status}`), { status: respuesta.status });

export const trozos = (lista, tamano) => Array.from({ length: Math.ceil(lista.length / tamano) }, (_, n) => lista.slice(n * tamano, (n + 1) * tamano));
