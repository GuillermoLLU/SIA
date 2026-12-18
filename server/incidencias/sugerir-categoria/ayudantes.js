import { categoriasPara } from '../compartido/categorias.js';
import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { ultimaDeCada } from '../compartido/notas-del-metodo.js';
import { preguntaDe } from './ayudantes-pregunta.js';
import { sugerenciaDe } from './ayudantes-respuesta.js';
import { SIN_ANALIZAR, SIN_IA, SIN_NOTAS } from './constantes.js';

export const sugerir = async (issue, delEquipo, preguntar) => {
  const ultimas = ultimaDeCada(conLasDelEquipo(issue.worklog, delEquipo));
  if (!ultimas.diagnosis && !ultimas.resolution) return { category: null, reason: SIN_NOTAS };
  const categorias = categoriasPara(issue).filter(({ id }) => id !== SIN_ANALIZAR);
  try {
    return sugerenciaDe(await preguntar(preguntaDe(issue, ultimas, categorias)), categorias);
  } catch {
    return { category: null, reason: SIN_IA };
  }
};

export const unaALaVez = (enCurso, clave, hacer) => {
  if (!enCurso.has(clave)) enCurso.set(clave, hacer().finally(() => enCurso.delete(clave)));
  return enCurso.get(clave);
};
