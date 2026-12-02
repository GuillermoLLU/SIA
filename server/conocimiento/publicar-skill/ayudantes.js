import { huella } from '../compartido/huella.js';
import { resultado } from '../compartido/resultado.js';
import { fichaDe } from './ayudantes-ficha.js';
import { SKILL_MD } from './constantes.js';

export const tokenDe = (tokens, visibilidad) => (visibilidad ? tokens.find((token) => huella(token) === visibilidad) : null);

export const esComun = async (db, id) => {
  const publicada = await resultado(db.from('skills').select().eq('id', id).maybeSingle());
  return publicada !== null && !publicada.scope;
};

export const publicar = async (db, { id, files: ficheros, scope }) => {
  const ficha = fichaDe(id, ficheros.find((fichero) => fichero.path === SKILL_MD).content);
  await resultado(db.from('skills').upsert({ ...ficha, scope, updated_at: new Date().toISOString() }));
  await resultado(db.from('skill_files').upsert(ficheros.map((fichero) => ({ skill_id: id, path: fichero.path, content: fichero.content })), { onConflict: 'skill_id,path' }));
  const guardados = await resultado(db.from('skill_files').select().eq('skill_id', id));
  const sobran = guardados.filter((guardado) => !ficheros.some((fichero) => fichero.path === guardado.path)).map((guardado) => guardado.id);
  if (sobran.length) await resultado(db.from('skill_files').delete().in('id', sobran));
};
