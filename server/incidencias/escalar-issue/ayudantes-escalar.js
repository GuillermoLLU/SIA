// Lo que hace Escalar en Remedy (y, al unirla, en Jira), con las piezas inyectadas: platform, enRemedy, lectura, jira
// y jiraComenta (compartido/escalados.js).
import { conEstado } from '../../shared/con-estado.js';
import { avisoAlCentro, conLineaDeJira, lineaDeJira, notaDeNuevoEscalado, ticketDe, valoresDeEscalar } from '../compartido/ayudantes-escalados.js';
import { ANTECEDENTES, NUEVO_ESCALADO } from '../compartido/constantes-escalados.js';
import { problemaDeEditar } from '../compartido/edicion.js';
import { comprobarTicket, conN3, marcarN3, vincular } from '../compartido/escalados.js';
import { dejarNota, dejarNotaDeSia } from '../compartido/nota-de-sia.js';
import { ultimaDeCada } from '../compartido/notas-del-metodo.js';
import { TICKET_NO_VALIDO, yaUnida } from './constantes-escalar.js';

// La nota [ANTECEDENTES] mía que aún puedo editar (compartido/edicion.js), la más reciente, o undefined. notas: las de
// SIA de la issue (platform_issue_notes)
export const antecedentesEditables = (notas, usuario, ahora) => notas
  .filter((nota) => nota.tag === ANTECEDENTES && !problemaDeEditar(nota, usuario, ahora))
  .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];

// Al crear un escalado, la nota [ANTECEDENTES] se completa con lo buscado en Jira al escalar: la mía, si aún la puedo
// editar; si no (de otra persona, pasado el plazo o solo en Remedy), una nueva con lo que decía y lo de Jira. En Remedy,
// que no edita notas, va siempre como una nueva → { how: 'edited' | 'added', warning? }
export const completarAntecedentes = async (piezas, { user, accessToken }, issue, notas, encontrados, ahora) => {
  const linea = lineaDeJira(encontrados);
  const mia = antecedentesEditables(notas, user.id, ahora);
  if (!mia) {
    const nueva = await dejarNotaDeSia(piezas, accessToken, issue.id, ANTECEDENTES, conLineaDeJira(ultimaDeCada(issue.worklog).background.text, linea));
    return { how: 'added', ...(nueva.warning ? { warning: nueva.warning } : {}) };
  }
  const texto = conLineaDeJira(mia.body, linea);
  await piezas.platform.rpc(accessToken, 'platform_edit_issue_note', { p_note: mia.id, p_body: texto });
  try {
    await piezas.enRemedy.anotar(issue.id, { 'Detailed Description': `[${ANTECEDENTES}] ${texto}`, 'View Access': 'Internal' });
    return { how: 'edited' };
  } catch (error) {
    return { how: 'edited', warning: `Antecedentes completados en SIA, pero no en Remedy: ${error.message}` };
  }
};

// Crear un escalado: el Jira aún no se crea (falta SIGLO), pero en Remedy quedan la nota [NUEVO ESCALADO] y el aviso
// público al centro, pasa a Pendiente de proveedor (una Resuelta, por la causa raíz, sigue Resuelta), se completan los
// antecedentes y, a un N3, la etiqueta ITD y bug del sistema → { ok, sent: false, note, notified, background, categorized?, warning? }
export const escalarDeNuevo = async (piezas, quien, issue, notas, campos, ahora) => {
  const avisos = [];
  const anotar = async (nueva) => { const dejada = await dejarNota(piezas, quien.accessToken, issue.id, nueva); if (dejada.warning) avisos.push(dejada.warning); };
  await anotar({ etiqueta: NUEVO_ESCALADO, texto: notaDeNuevoEscalado(campos) });
  const aviso = avisoAlCentro(issue, { como: 'nuevo', a: campos.target.trim() || (campos.dest === 'other' ? campos.destOther.trim() : '') });
  if (aviso) await anotar({ texto: aviso, visibilidad: 'public' });
  const pendiente = valoresDeEscalar(issue);
  if (pendiente) {
    try { await piezas.enRemedy.cambiar(issue.id, pendiente); } catch (error) { avisos.push(`Nota anotada, pero no pasó a Pendiente en Remedy: ${error.message}`); }
  }
  const antecedentes = await completarAntecedentes(piezas, quien, issue, notas, campos.jiraFound, ahora);
  if (antecedentes.warning) avisos.push(antecedentes.warning);
  const hecho = { ok: true, sent: false, note: true, notified: Boolean(aviso), background: antecedentes.how, ...(avisos.length ? { warning: avisos.join(' ') } : {}) };
  return conN3(hecho, await marcarN3(piezas, issue, campos.level));
};

// Unirla a un ticket que ya existe: se vincula como en Relaciones (compartido/escalados.js), con el comentario como
// nota y para el ticket; a un N3, además, ITD y bug del sistema → { ok, sent: true, key, vendor, jira, notified,
// categorized?, warning? }
export const unirATicket = async (piezas, quien, issue, campos) => {
  const ticket = ticketDe(campos.linked === 'other' ? campos.linkedOther : campos.linked);
  if (!ticket) throw conEstado(400, TICKET_NO_VALIDO);
  if (issue.vendorTicket.toUpperCase().includes(ticket.key)) throw conEstado(409, yaUnida(ticket.key));
  await comprobarTicket(piezas, ticket);
  const comentario = campos.comment.trim();
  const hecho = await vincular(piezas, quien, issue, ticket, { nota: comentario, comentario });
  return conN3({ ...hecho, sent: true }, await marcarN3(piezas, issue, campos.level));
};
