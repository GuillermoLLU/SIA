// El Jira de los escalados (E/S): el detalle de un ticket, comentarlo y sus transiciones, por la API REST v2 de Jira
// Server con el token de la persona (o el del Jira falso, con el Sandbox). configuracion: () => { baseUrl, token }
// (config/config.js: jiraOf); fetch: el de Node (se inyecta para las pruebas).
import { conEstado } from '../../shared/con-estado.js';
import { explicar, respuestaMala } from '../../shared/jira-rest.js';
import { detalleDe, transicionesDe } from './ayudantes-jira.js';
import { CAMPOS_DEL_DETALLE, NO_EXISTE, SIN_JIRA, SIN_JIRA_PARA_VER } from './constantes-jira.js';

export const crearJiraDeEscalados = ({ configuracion, fetch }) => {
  const listo = () => { const { baseUrl, token } = configuracion(); return Boolean(baseUrl && token); };

  // una petición a la API; sin Jira, el 409 de sinJira; lo que no llega o no es 2xx, explicado
  const pedir = async (metodo, ruta, cuerpo, sinJira = SIN_JIRA) => {
    if (!listo()) throw conEstado(409, sinJira);
    const { baseUrl, token } = configuracion();
    let respuesta;
    try {
      respuesta = await fetch(`${baseUrl.replace(/\/+$/, '')}/rest/api/2/${ruta}`, {
        method: metodo, headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
        ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      });
    } catch (error) { throw explicar(error); }
    return respuesta;
  };
  const leer = async (respuesta) => {
    if (!respuesta.ok) throw explicar(respuestaMala(respuesta));
    const texto = await respuesta.text();
    return texto ? JSON.parse(texto) : null;
  };
  const deUno = (clave) => `issue/${encodeURIComponent(clave)}`;

  return {
    listo,
    // el detalle de un ticket (ayudantes-jira.js detalleDe), o null si no existe
    async detalle(clave) {
      const respuesta = await pedir('GET', `${deUno(clave)}?fields=${CAMPOS_DEL_DETALLE}`, null, SIN_JIRA_PARA_VER);
      return NO_EXISTE.includes(respuesta.status) ? null : detalleDe(await leer(respuesta));
    },
    // comentar en un ticket → { id }
    comentar: async (clave, texto) => ({ id: (await leer(await pedir('POST', `${deUno(clave)}/comment`, { body: texto }))).id }),
    transiciones: async (clave) => transicionesDe(await leer(await pedir('GET', `${deUno(clave)}/transitions`))),
    transicionar: async (clave, id) => { await leer(await pedir('POST', `${deUno(clave)}/transitions`, { transition: { id } })); },
  };
};
