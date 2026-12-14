import { conEstado } from '../../shared/con-estado.js';
import { conTexto } from '../compartido/con-texto.js';
import { SIN_ANALIZAR } from '../compartido/constantes-categorias.js';
import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';
import { FALTA_EL_MOTIVO, OBLIGATORIOS } from './constantes.js';

export const faltanNotas = (issue, ultimas) => {
  const critica = issue.priority === 'CRITICAL';
  return notasDelMetodo(critica, ['diagnosis', ...(critica ? ['restored'] : [])]).filter(({ key }) => !ultimas[key]).map(({ label }) => label);
};

export const comprobarNotas = (issue, ultimas) => {
  const faltan = faltanNotas(issue, ultimas);
  if (faltan.length) throw conEstado(409, `Para escribir la nota de cierre faltan las notas: ${faltan.join(', ')}.`);
};

export const comprobarCampos = (campos, ultimas) => {
  const envio = { ...campos, note: conTexto(campos.note) ? campos.note : ultimas.resolution?.text };
  const vacio = OBLIGATORIOS.find(([clave]) => !conTexto(envio[clave]));
  if (vacio) throw conEstado(400, `Falta: ${vacio[1]}`);
};

export const comprobarMotivo = (campos) => {
  if (campos.category === SIN_ANALIZAR && campos.unanalyzed === '') throw conEstado(400, FALTA_EL_MOTIVO);
};

export const comprobarEnvio = (issue, delEquipo, campos) => {
  const ultimas = ultimaDeCada(conLasDelEquipo(issue.worklog, delEquipo));
  comprobarNotas(issue, ultimas);
  comprobarCampos(campos, ultimas);
  comprobarMotivo(campos);
};
