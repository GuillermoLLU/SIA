import { conEstado } from '../../shared/con-estado.js';
import { notaDeRemedy, notaNueva, pasosParaEmpezar, problemaDeLaNota } from './ayudantes.js';
import { PARA_EMPEZAR } from './constantes.js';

// La situación inicial empieza el trabajo: una Asignada pasa a En curso en Remedy → started, la issue ha cambiado
const empezar = async (enRemedy, issue, nombre, guardada) => {
  const pasos = pasosParaEmpezar(issue, nombre);
  try {
    for (const valores of pasos) await enRemedy.cambiar(issue.id, valores);
  } catch (error) {
    return { ...guardada, started: false, warning: `Nota guardada, pero Remedy no ha pasado ${issue.id} a En curso: ${error.message}` };
  }
  return pasos.length ? { ...guardada, started: true } : guardada;
};

// Una nota → { id, remedy, started?, warning? }. La interna o pública va también a Remedy (remedy: si ha llegado); si no
// la acepta, se queda en SIA y se avisa (warning), sin error: reintentarla la duplicaría en SIA
export const anotarIssue = async ({ foto, platform, enRemedy }, { user, accessToken }, id, cuerpo) => {
  const issue = foto.buscar(id);
  const problema = problemaDeLaNota(cuerpo, issue);
  if (problema) throw conEstado(400, problema);
  const nota = notaNueva(cuerpo);
  const nueva = await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, ...nota });
  const deRemedy = notaDeRemedy(nota);
  if (!deRemedy) return { id: nueva, remedy: false };
  let remedy;
  try {
    remedy = await enRemedy.anotar(id, deRemedy);
  } catch (error) {
    return { id: nueva, remedy: false, warning: `Nota guardada en SIA, pero no en Remedy: ${error.message}` };
  }
  return remedy && nota.p_tag === PARA_EMPEZAR && issue ? empezar(enRemedy, issue, user.name, { id: nueva, remedy }) : { id: nueva, remedy };
};
