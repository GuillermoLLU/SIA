import { conEstado } from '../../shared/con-estado.js';
import { conTexto } from '../compartido/con-texto.js';
import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';
import { OBLIGATORIOS } from './constantes.js';

export const faltanEnRemedy = (issue, ultimas) => {
  const critica = issue.priority === 'CRITICAL';
  const faltan = notasDelMetodo(critica, ['diagnosis', ...(critica ? ['restored'] : [])]).filter(({ key }) => !ultimas[key]).map(({ label }) => label);
  return issue.category ? faltan : [...faltan, 'Categoría'];
};

export const comprobarNotas = (issue, ultimas) => {
  const faltan = faltanEnRemedy(issue, ultimas);
  if (faltan.length) throw conEstado(409, `Para escribir la nota de cierre faltan en Remedy: ${faltan.join(', ')}.`);
};

export const comprobarCampos = (campos, ultimas) => {
  const envio = { ...campos, note: conTexto(campos.note) ? campos.note : ultimas.resolution?.text };
  const vacio = OBLIGATORIOS.find(([clave]) => !conTexto(envio[clave]));
  if (vacio) throw conEstado(400, `Falta: ${vacio[1]}`);
};

export const comprobarEnvio = (issue, campos) => {
  const ultimas = ultimaDeCada(issue.worklog);
  comprobarNotas(issue, ultimas);
  comprobarCampos(campos, ultimas);
};
