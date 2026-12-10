import { conEstado } from '../../shared/con-estado.js';
import { intentarEnBorradores } from '../compartido/borradores.js';
import { conSusNotas } from '../compartido/notas-del-equipo.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { comprobarEnvio } from './ayudantes.js';
import { olvidarBorrador } from './ayudantes-borrador.js';
import { grupoDelEscalado } from './ayudantes-grupo.js';
import { camposDeResolver } from './ayudantes-campos.js';
import { mensajeDeResolucion, notaDeRemedy, notasDelCierre, valoresDeResuelta } from './ayudantes-cierre.js';

// En Remedy, Resuelta; si no lo acepta, no se resuelve (ni notas ni se borra el borrador). Sin Remedy, false
const resolverEnRemedy = async (enRemedy, id, nota) => {
  try {
    return await enRemedy.cambiar(id, valoresDeResuelta(nota));
  } catch (error) {
    throw conEstado(error.status || 503, `Remedy no la ha resuelto: ${error.message}`);
  }
};

// Una nota en SIA y, si hay Remedy, como nota de trabajo; si Remedy no la acepta, se queda en SIA y se avisa
const dejarNota = async ({ platform, enRemedy }, accessToken, id, nota) => {
  await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, ...nota });
  try {
    await enRemedy.anotar(id, notaDeRemedy(nota));
    return null;
  } catch (error) {
    return `Nota guardada en SIA, pero no en Remedy: ${error.message}`;
  }
};

// Confirmar Resolver: todo se comprueba otra vez y, si cumple, Resuelta en Remedy, la nota [RESOLUCION] y el mensaje al
// centro como nota pública, y el borrador deja de hacer falta (si no se puede borrar, se queda). Si su escalado ya está
// resuelto y hay más abiertas que dependen de él, cuáles, para seguir con el grupo → { resolved, group?, warning? }
export const resolverIssue = async (piezas, quien, id, cuerpo) => {
  const issue = await conSusNotas(piezas, quien, await issueResoluble(piezas, quien, id));
  const envio = comprobarEnvio(issue, camposDeResolver(cuerpo));
  const mensaje = mensajeDeResolucion(envio, cuerpo.message);
  const grupo = grupoDelEscalado(piezas.foto.leer().issues, issue, piezas.visto.estados, piezas.ahora());
  const resolved = await resolverEnRemedy(piezas.enRemedy, id, envio.note);
  const avisos = [];
  for (const nota of notasDelCierre(envio.note, mensaje)) avisos.push(await dejarNota(piezas, quien.accessToken, id, nota));
  intentarEnBorradores(piezas.borradores, (db) => olvidarBorrador(db, quien.user.id, id));
  const warning = avisos.filter(Boolean).join(' ');
  return { resolved, ...(grupo ? { group: grupo } : {}), ...(warning ? { warning } : {}) };
};
