// Lo que hacen en Remedy y en Jira Escalar (al unirla a un ticket) y vincularla al escalado de su grupo (E/S, con las
// piezas inyectadas: platform, enRemedy, lectura, jira y jiraComenta, que dice si se comenta en Jira; de momento, solo
// con el Sandbox, el Jira falso).
import { conEstado } from '../../shared/con-estado.js';
import { ACABADAS_EN_REMEDY, ACTUALIZAR_ESCALADO } from './constantes-escalados.js';
import { avisoAlCentro, esFinal, esPeticion, textoDeFinal, valoresDeN3, valoresDeVincular } from './ayudantes-escalados.js';
import { dejarNota } from './nota-de-sia.js';

export const SIN_REMEDY_PARA_VINCULAR = 'Vincular escribe en Remedy: configúralo en ⚙️ Configuración → Conexiones (o enciende el Sandbox).';
const SIN_JIRA_PARA_VINCULAR = 'Para vincular hay que comprobar en Jira que el escalado sigue vivo: configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox.';

// Que el ticket siga vivo: en Jira (sin poder mirarlo, no se vincula) o, una incidencia, en Remedy; si no, lanza 409
export const comprobarTicket = async ({ jira, lectura }, { key, jira: deJira }) => {
  if (deJira) {
    if (!jira.listo()) throw conEstado(409, SIN_JIRA_PARA_VINCULAR);
    const ticket = await jira.detalle(key);
    if (!ticket) throw conEstado(409, `${key} no existe en Jira (o no se puede ver): no se vincula.`);
    if (esFinal(ticket)) throw conEstado(409, textoDeFinal(key, ticket.status));
    return;
  }
  const otra = (await lectura.incidencias([key])).get(key);
  if (!otra) throw conEstado(409, `${key} no existe en Remedy: no se vincula.`);
  if (ACABADAS_EN_REMEDY.has(otra.status)) throw conEstado(409, textoDeFinal(key, ACABADAS_EN_REMEDY.get(otra.status)));
};

// los avisos, en una sola frase
const conAvisos = (hecho, avisos) => ({ ...hecho, ...(avisos.length ? { warning: avisos.join(' ') } : {}) });

// Vincularla a un ticket (ya comprobado): en Remedy, la clave delante en el número de proveedor y Pendiente de
// proveedor, la nota [ACTUALIZAR ESCALADO] y el aviso público al centro; en Jira, si se comenta, el comentario
// → { ok, key, vendor, jira: 'commented' | 'skipped', notified, warning? }
export const vincular = async (piezas, { accessToken }, issue, { key, jira: deJira }, { nota, comentario }) => {
  const valores = valoresDeVincular(issue, key);
  if (!(await piezas.enRemedy.cambiar(issue.id, valores))) throw conEstado(409, SIN_REMEDY_PARA_VINCULAR);
  const avisos = [];
  const anotar = async (nueva) => { const dejada = await dejarNota(piezas, accessToken, issue.id, nueva); if (dejada.warning) avisos.push(dejada.warning); };
  await anotar({ etiqueta: ACTUALIZAR_ESCALADO, texto: nota });
  const aviso = avisoAlCentro(issue, { como: 'actualizar', clave: key });
  if (aviso) await anotar({ texto: aviso, visibilidad: 'public' });
  let jira = 'skipped';
  if (deJira && piezas.jiraComenta() && piezas.jira.listo()) {
    try {
      await piezas.jira.comentar(key, comentario);
      jira = 'commented';
    } catch (error) { avisos.push(`Vinculada en Remedy, pero no se pudo comentar en ${key}: ${error.message}`); }
  }
  return conAvisos({ ok: true, key, vendor: valores['Vendor Ticket Number'], jira, notified: Boolean(aviso) }, avisos);
};

// Escalada a un N3, o unida a un escalado de un N3 (nivel): la etiqueta ITD y, si no es una petición, bug del sistema
// (ayudantes-escalados.js valoresDeN3) → { categorized, warning? }; categorized: si se ha categorizado como bug
export const marcarN3 = async ({ enRemedy }, issue, nivel) => {
  const peticion = esPeticion(issue.serviceType);
  const valores = valoresDeN3(nivel, peticion, issue.tags);
  if (!valores) return { categorized: false };
  try {
    return { categorized: (await enRemedy.cambiar(issue.id, valores)) && !peticion };
  } catch (error) {
    return { categorized: false, warning: `No se pudo marcar como escalada a un N3 en Remedy: ${error.message}` };
  }
};

// lo hecho, con lo de N3 (categorized y su aviso, si lo hay)
export const conN3 = (hecho, n3) => conAvisos({ ...hecho, ...(n3.categorized ? { categorized: true } : {}) }, [hecho.warning, n3.warning].filter(Boolean));
