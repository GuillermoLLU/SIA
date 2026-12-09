import { conEstado } from '../../shared/con-estado.js';
import { jiraKey } from '../../shared/jira.js';
import { issueMia } from '../compartido/ayudantes-mia.js';
import { esFinal, transicionDeReabrir } from '../compartido/ayudantes-escalados.js';
import { conTexto } from '../compartido/con-texto.js';
import { MAX_TEXTO } from '../compartido/constantes.js';
import { ACTUALIZAR_ESCALADO } from '../compartido/constantes-escalados.js';
import { dejarNota } from '../compartido/nota-de-sia.js';
import { comentarioDeReabrir, noExiste, noResuelto, notaDeReabrir, SIN_JIRA, SIN_JIRA_PARA_REABRIR, SIN_MOTIVO, SOLO_PENDIENTE, sinTransicion } from './constantes.js';

// Reabrir el escalado si la solución no convence: solo uno resuelto, de una pendiente mía. En Jira, si se comenta (de
// momento, con el Sandbox), lo devuelve a un estado abierto (la transición de reabrir) y lo comenta; en SIA y en
// Remedy, la nota [ACTUALIZAR ESCALADO] con el motivo. Después, el vigía de los escalados lo vuelve a mirar
// → { ok, key, jira: 'reopened' | 'skipped', status?, warning? }
export const reabrirEscalado = async (piezas, quien, id, cuerpo) => {
  const motivo = cuerpo?.reason;
  if (!conTexto(motivo) || motivo.length > MAX_TEXTO) throw conEstado(400, SIN_MOTIVO);
  const issue = await issueMia(piezas, quien, id, 'reabrir el escalado de');
  const clave = jiraKey(issue.vendorTicket)?.key;
  if (!clave) throw conEstado(409, SIN_JIRA);
  if (issue.status !== 'PENDING') throw conEstado(409, SOLO_PENDIENTE);
  if (!piezas.jira.listo()) throw conEstado(409, SIN_JIRA_PARA_REABRIR);
  const ticket = await piezas.jira.detalle(clave);
  if (!ticket) throw conEstado(409, noExiste(clave));
  if (!esFinal(ticket)) throw conEstado(409, noResuelto(clave, ticket.status));
  const avisos = [];
  let hecho = 'skipped', estado = '';
  if (piezas.jiraComenta()) {
    const transicion = transicionDeReabrir(await piezas.jira.transiciones(clave));
    if (!transicion) throw conEstado(409, sinTransicion(clave));
    await piezas.jira.transicionar(clave, transicion.id);
    estado = transicion.to.name;
    hecho = 'reopened';
    try {
      await piezas.jira.comentar(clave, comentarioDeReabrir(id, motivo.trim()));
    } catch (error) { avisos.push(`Reabierto, pero no se pudo comentar en ${clave}: ${error.message}`); }
  }
  const nota = await dejarNota(piezas, quien.accessToken, id, { etiqueta: ACTUALIZAR_ESCALADO, texto: notaDeReabrir(clave, estado, motivo.trim()) });
  if (nota.warning) avisos.push(nota.warning);
  await piezas.mirarLosJira();
  return { ok: true, key: clave, jira: hecho, ...(estado ? { status: estado } : {}), ...(avisos.length ? { warning: avisos.join(' ') } : {}) };
};
