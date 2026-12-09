import { CAMPOS, LOTE, NO_LO_CONOCE, SIN_CONFIGURAR, SUELTOS } from './constantes-jira.js';
import { explicar, respuestaMala } from '../../shared/jira-rest.js';
import { conCambios, falla, ticketDe, trozos } from './ayudantes-jira.js';

export const crearJira = ({ configuracion, fetch }) => {
  const pedir = (ruta) => {
    const { baseUrl, token } = configuracion();
    return fetch(`${baseUrl.replace(/\/+$/, '')}/rest/api/2/${ruta}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  };

  const buscar = async (claves, conHistorial) => {
    const respuesta = await pedir(`search?jql=${encodeURIComponent(`key in (${claves.join(',')})`)}&fields=${CAMPOS}&maxResults=${claves.length}&validateQuery=warn${conCambios(conHistorial)}`);
    if (!respuesta.ok) throw respuestaMala(respuesta);
    return ((await respuesta.json()).issues || []).map((x) => ticketDe(x.key, x.fields, conHistorial ? x.changelog : null));
  };

  const pedirUno = async (clave, conHistorial) => {
    const respuesta = await pedir(`issue/${encodeURIComponent(clave)}?fields=${CAMPOS}${conCambios(conHistorial)}`);
    if (NO_LO_CONOCE.includes(respuesta.status)) return null;
    if (!respuesta.ok) throw respuestaMala(respuesta);
    const x = await respuesta.json();
    return ticketDe(clave, x.fields, conHistorial ? x.changelog : null);
  };

  const buscarPorLotes = async (claves, conHistorial, avance) => {
    const encontrados = [];
    for (const lote of trozos(claves, LOTE)) {
      encontrados.push(...await buscar(lote, conHistorial));
      avance.alAvanzar(avance.hechas += lote.length);
    }
    return encontrados;
  };

  const pedirSueltos = async (claves, historial) => {
    const encontrados = [];
    for (const grupo of trozos(claves, SUELTOS)) encontrados.push(...(await Promise.all(grupo.map((clave) => pedirUno(clave, historial.has(clave))))).filter(Boolean));
    return encontrados;
  };

  const traer = async (claves, historial, alAvanzar) => {
    const avance = { hechas: 0, alAvanzar };
    const encontrados = [...await buscarPorLotes(claves.filter((clave) => historial.has(clave)), true, avance), ...await buscarPorLotes(claves.filter((clave) => !historial.has(clave)), false, avance)];
    const traidos = new Set(encontrados.map((ticket) => ticket.key));
    return [...encontrados, ...await pedirSueltos(claves.filter((clave) => !traidos.has(clave)), historial)];
  };

  const tickets = async (claves, { alAvanzar, conHistorial }) => {
    const { baseUrl, token } = configuracion();
    if (!baseUrl || !token) throw falla(SIN_CONFIGURAR, 400);
    const found = await traer(claves, conHistorial, alAvanzar).catch((error) => { throw explicar(error); });
    const traidos = new Set(found.map((ticket) => ticket.key));
    return { found, missing: claves.filter((clave) => !traidos.has(clave)) };
  };

  return { tickets };
};
