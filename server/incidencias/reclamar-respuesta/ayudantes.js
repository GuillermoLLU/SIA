import { conEstado } from '../../shared/con-estado.js';
import { jiraKey } from '../../shared/jira.js';
import { conTexto } from '../compartido/con-texto.js';
import { MAX_TEXTO, NO_ESTA_EN_LA_FOTO } from '../compartido/constantes.js';
import { dejarNota } from '../compartido/nota-de-sia.js';
import { reclamacionEnJira, SIN_RECLAMACION, SOLO_PENDIENTE } from './constantes.js';

const valeElTexto = (texto) => conTexto(texto) && texto.length <= MAX_TEXTO;

// «Reclamar respuesta» a quien la tiene parada: la nota interna de la reclamación (note: con a quién y qué, la redacta
// la web) en SIA y en Remedy y, si su número de proveedor lleva un Jira y se comenta en Jira (de momento, con el
// Sandbox), la reclamación (message) como comentario en ese Jira → { id, remedy, jira: 'commented' | 'skipped', key?,
// warning? }
export const reclamarRespuesta = async (piezas, { accessToken }, id, cuerpo) => {
  const { note, message } = cuerpo ?? {};
  if (!valeElTexto(note) || !valeElTexto(message)) throw conEstado(400, SIN_RECLAMACION);
  const issue = piezas.foto.buscar(id);
  if (!issue) throw conEstado(404, NO_ESTA_EN_LA_FOTO);
  if (issue.status !== 'PENDING') throw conEstado(409, SOLO_PENDIENTE);
  const nota = await dejarNota(piezas, accessToken, id, { texto: note.trim() });
  const avisos = nota.warning ? [nota.warning] : [];
  const clave = jiraKey(issue.vendorTicket)?.key;
  let jira = 'skipped';
  if (clave && piezas.jiraComenta() && piezas.jira.listo()) {
    try {
      await piezas.jira.comentar(clave, reclamacionEnJira(id, message.trim()));
      jira = 'commented';
    } catch (error) { avisos.push(`Reclamación anotada, pero no se pudo comentar en ${clave}: ${error.message}`); }
  }
  return { id: nota.id, remedy: nota.remedy, jira, ...(clave ? { key: clave } : {}), ...(avisos.length ? { warning: avisos.join(' ') } : {}) };
};
