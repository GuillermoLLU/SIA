import { conEstado } from '../../shared/con-estado.js';
import { conTexto } from '../compartido/con-texto.js';
import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';

export const comprobarNotas = (issue) => {
  const ultimas = ultimaDeCada(issue.worklog);
  const faltan = notasDelMetodo(issue.priority === 'CRITICAL').filter(({ key }) => !ultimas[key]).map(({ label }) => label);
  if (faltan.length) throw conEstado(409, `Para escalar faltan en Remedy: ${faltan.join(', ')}.`);
};

export const comprobarUnir = (campos) => {
  if (!conTexto(campos[campos.linked === 'other' ? 'linkedOther' : 'linked'])) throw conEstado(400, 'Falta: el ticket al que unirla.');
  if (!conTexto(campos.comment)) throw conEstado(400, 'Falta: el comentario para el ticket.');
};

export const comprobarEscalado = (campos) => {
  if (!conTexto(campos.dest) || (campos.dest === 'other' && !conTexto(campos.destOther))) throw conEstado(400, 'Falta: a qué equipo se escala.');
  if (!conTexto(campos.reason)) throw conEstado(400, 'Falta: qué pasa.');
};

export const comprobarEnvio = (issue, campos) => {
  comprobarNotas(issue);
  (campos.mode === 'link' ? comprobarUnir : comprobarEscalado)(campos);
};
