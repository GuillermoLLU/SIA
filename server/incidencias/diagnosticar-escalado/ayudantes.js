import { conEstado } from '../../shared/con-estado.js';
import { jiraKey } from '../../shared/jira.js';
import { issueMia } from '../compartido/ayudantes-mia.js';
import { conPrefijo } from '../compartido/ayudantes-escalados.js';
import { conTexto } from '../compartido/con-texto.js';
import { ABIERTAS, MAX_TEXTO } from '../compartido/constantes.js';
import { dejarNota } from '../compartido/nota-de-sia.js';
import { DIAGNOSTICO, EN_CURSO, SIN_DIAGNOSTICO, YA_CERRADA } from './constantes.js';

// Establecer el diagnóstico (cuando el escalado ya ha respondido): la nota [DIAGNOSTICO] en SIA y en Remedy; la de un
// escalado empieza «Diagnóstico del escalado de <Jira>: » (si se ha borrado, se pone). Con el diagnóstico vuelve a
// trabajarse: una Pendiente pasa a En curso en Remedy, a nombre de quien la tiene (o de quien diagnostica, si no tiene
// responsable) → { ok, started, warning? }
export const diagnosticar = async (piezas, quien, id, cuerpo) => {
  const texto = cuerpo?.text;
  if (!conTexto(texto) || texto.length > MAX_TEXTO) throw conEstado(400, SIN_DIAGNOSTICO);
  const issue = await issueMia(piezas, quien, id, 'diagnosticar');
  if (!ABIERTAS.has(issue.status)) throw conEstado(409, YA_CERRADA);
  const clave = jiraKey(issue.vendorTicket)?.key;
  const nota = await dejarNota(piezas, quien.accessToken, id, { etiqueta: DIAGNOSTICO, texto: clave ? conPrefijo(clave, texto) : texto.trim() });
  const avisos = nota.warning ? [nota.warning] : [];
  let started = false;
  if (issue.status === 'PENDING') {
    try {
      started = await piezas.enRemedy.cambiar(id, { Status: EN_CURSO, ...(issue.assignee ? {} : { Assignee: quien.user.name }) });
    } catch (error) { avisos.push(`Diagnóstico anotado, pero no pasó a En curso en Remedy: ${error.message}`); }
  }
  return { ok: true, started, ...(avisos.length ? { warning: avisos.join(' ') } : {}) };
};
