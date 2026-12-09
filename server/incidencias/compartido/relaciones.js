import { conEstado } from '../../shared/con-estado.js';
import { issueMia } from './ayudantes-mia.js';
import { breve } from './breve.js';
import { nombresDeCentros, notaDeAntecedentes, pasosDe, periodoDe, planDelGrupo } from './ayudantes-relaciones.js';
import { HECHAS } from './constantes.js';
import { ANTECEDENTES, CONSIGO_MISMA, ELIGE, MAX_RELACIONAR, PRIMERO_LA_RECURRENCIA, SIN_REMEDY } from './constantes-relaciones.js';
import { dejarNotaDeSia } from './nota-de-sia.js';
import { conSusNotas } from './notas-del-equipo.js';

// Los pasos de la pestaña Relaciones (la recurrencia y, después, los antecedentes) en el bridge: lo que lee de Remedy
// al momento (lectura, lecturaDeRemedy de remedy.js), relacionar en Remedy (enRemedy) y sus notas, que solo deja SIA.

// Una issue mía, con sus notas de SIA: los pasos del método cuentan también lo escrito en SIA
export const issueMiaConNotas = async (piezas, quien, id, verbo) => conSusNotas(piezas, quien, await issueMia(piezas, quien, id, verbo));

// Los antecedentes van después de la recurrencia
export const exigirLaRecurrencia = (issue) => {
  if (!pasosDe(issue).recurrence) throw conEstado(409, PRIMERO_LA_RECURRENCIA);
};

// Los antecedentes que ya tiene su grupo en Remedy ahora: las de su grupo resueltas o cerradas → { root, found }
export const losDelGrupo = async (lectura, id) => {
  const suyas = (await lectura.relaciones([id]))?.get(id);
  const raiz = suyas?.parent || (suyas?.children.length ? id : '');
  if (!raiz) return { root: '', found: [] };
  const hijas = raiz === id ? suyas.children : (await lectura.relaciones([raiz])).get(raiz).children;
  const halladas = await lectura.incidencias([raiz, ...hijas].filter((otra) => otra !== id));
  return { root: raiz, found: [...halladas.values()].filter((i) => HECHAS.has(i.status)) };
};

// Lo que toca después de la recurrencia: nada si los antecedentes ya están; registrar los de su grupo, o buscarlos
export const loQueSigue = async (lectura, issue) => {
  if (pasosDe(issue).background) return null;
  return (await losDelGrupo(lectura, issue.id)).found.length ? 'register' : 'search';
};

const elegidasValidas = (to) => Array.isArray(to) && to.length && to.length <= MAX_RELACIONAR && to.every((x) => typeof x === 'string');

// El plan de relacionar la issue con las elegidas (to) en un paso: en la recurrencia, abiertas de la foto; en los
// antecedentes (antes, la recurrencia hecha), resueltas o cerradas del periodo (days), de Remedy. Con sus relaciones en
// Remedy ahora y la padre elegida en un grupo nuevo (parent) → { issue, plan: { ...planDelGrupo, note, members } }
const prepararPlan = async (piezas, quien, id, { to, parent = '', days }, paso) => {
  if (!elegidasValidas(to)) throw conEstado(400, ELIGE);
  const issue = await issueMiaConNotas(piezas, quien, id, 'relacionar');
  const antecedentes = paso === ANTECEDENTES;
  if (antecedentes) exigirLaRecurrencia(issue);
  const { issues } = piezas.foto.leer();
  const donde = antecedentes ? await piezas.lectura.resueltas(periodoDe(days)) : issues;
  if (!donde) throw conEstado(409, SIN_REMEDY);
  const elegidas = [...new Set(to)].filter((otra) => otra !== id).map((otra) => donde.find((i) => i.id === otra) ?? otra);
  const idas = elegidas.filter((elegida) => typeof elegida === 'string');
  if (idas.length) throw conEstado(409, `${antecedentes ? 'Ya no están entre las resueltas del periodo' : 'Ya no están en la foto'}: ${idas.join(', ')}.`);
  if (!elegidas.length) throw conEstado(400, CONSIGO_MISMA);
  const relaciones = await piezas.lectura.relaciones([id, ...elegidas.map((elegida) => elegida.id)]);
  if (!relaciones) throw conEstado(409, SIN_REMEDY);
  const plan = planDelGrupo(issue, elegidas, relaciones, typeof parent === 'string' ? parent : '');
  if (plan.problem) throw conEstado(409, plan.problem);
  const nombres = nombresDeCentros([...issues, ...donde]);
  const members = [issue, ...elegidas].map((m) => ({ ...breve(m), centerName: nombres.get(m.center) || '', ...relaciones.get(m.id) }));
  return { issue, plan: { ...plan, ...(antecedentes && { note: notaDeAntecedentes(elegidas, plan) }), members } };
};

// El plan, para que el técnico lo confirme: no escribe nada
export const planDeRelacionar = async (piezas, quien, id, cuerpo, paso) => (await prepararPlan(piezas, quien, id, cuerpo, paso)).plan;

// Relacionar en Remedy lo confirmado, con el plan hecho otra vez con las relaciones de ahora, y dejar la nota de su paso
// → { issue, hecho: { ok, kind, parent, links, warning? } }. Si Remedy rechaza una a medias, se dice cuáles quedaron.
export const relacionarEnRemedy = async (piezas, quien, id, cuerpo, paso) => {
  const { issue, plan } = await prepararPlan(piezas, quien, id, cuerpo, paso);
  const hechas = [];
  for (const [hija, padre] of plan.links) {
    let escrita;
    try {
      escrita = await piezas.enRemedy.relacionar(hija, padre);
    } catch (error) {
      throw conEstado(error.status || 503, `${hechas.length ? `Relacionadas: ${hechas.join(', ')}. ` : ''}No se pudo relacionar ${hija} con ${padre}: ${error.message}`);
    }
    if (!escrita) throw conEstado(409, SIN_REMEDY);
    hechas.push(hija);
  }
  const nota = await dejarNotaDeSia(piezas, quien.accessToken, id, paso, plan.note);
  return { issue, hecho: { ok: true, kind: plan.kind, parent: plan.parent, links: plan.links, ...(nota.warning && { warning: nota.warning }) } };
};
