import { GRUPO, PROYECTO_CON_EQUIPOS } from '../compartido/constantes.js';
import { CANCELADA, CANCELADO } from './constantes.js';
import { segundos } from './ayudantes-segundos.js';
import { numero } from './ayudantes-numero.js';

const cancelada = () => Object.assign(new Error(CANCELADO), { status: 409, cancelled: true });

export const alCancelar = (senal) => new Promise((listo) => senal.addEventListener('abort', () => listo(CANCELADA), { once: true }));

export const siguiente = async (filas, parada, registrar) => {
  const paso = await Promise.race([filas.next(), parada]);
  if (paso !== CANCELADA) return paso;
  await filas.return?.().catch((error) => registrar(`[sia] la descarga cancelada no se ha cerrado: ${error.message}`));
  throw cancelada();
};

export const hayQuePedir = (ticket, clave) => !ticket || (Boolean(ticket.found) && (!ticket.resolved || ticket.moves == null || (ticket.team == null && clave.startsWith(PROYECTO_CON_EQUIPOS)) || (ticket.moves > 0 && ticket.hops == null)));

export const lineaDelRegistro = ({ tiempos, cuentas, quitadas, delInforme, jira }) => {
  const traidas = cuentas.inserted + cuentas.updated + cuentas.unchanged + cuentas.kept;
  return `[sia] métricas actualizadas en ${segundos(tiempos.inicio, tiempos.fin)}: conector ${segundos(tiempos.inicio, tiempos.conexion)} · conexión y consulta ${segundos(tiempos.conexion, tiempos.consulta)}`
    + ` · ${numero(traidas)} incidencias de Snowflake (${numero(cuentas.inserted)} nuevas, ${numero(cuentas.updated)} actualizadas, ${numero(quitadas)} quitadas por salir del grupo) en ${segundos(tiempos.consulta, tiempos.guardado)}`
    + ` · informe de ${numero(delInforme)} incidencias y Jira en ${segundos(tiempos.guardado, tiempos.fin)}`
    + (jira.message ? ` · Jira: ${jira.message}` : ` · ${numero(jira.tickets)} tickets de Jira`);
};

export const delGrupo = (repositorio) => repositorio.cuantasDelInforme(GRUPO);
