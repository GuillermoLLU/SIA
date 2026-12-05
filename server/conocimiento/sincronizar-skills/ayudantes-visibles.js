import { ID_DE_SKILL } from '../compartido/constantes.js';

export const idsVisibles = (publicadas, tokens) => new Set(publicadas.filter(({ id, scope }) => ID_DE_SKILL.test(id) && (!scope || tokens.includes(scope))).map(({ id }) => id));

export const rutaSegura = (ruta) => {
  const tramos = ruta.split(/[\\/]/).filter((tramo) => tramo && tramo !== '.');
  if (!tramos.length || tramos.includes('..') || /^[\\/]/.test(ruta) || /^[a-z]:/i.test(tramos[0])) return null;
  return tramos.join('/');
};

export const ficherosVisibles = (guardados, visibles) => guardados.flatMap(({ skill_id: id, path: ruta, content: contenido }) => {
  const segura = visibles.has(id) ? rutaSegura(ruta) : null;
  return segura === null ? [] : [{ destino: `${id}/${segura}`, contenido }];
});
