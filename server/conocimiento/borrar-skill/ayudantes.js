import { resultado } from '../compartido/resultado.js';

export const esComun = async (db, id) => {
  const publicada = await resultado(db.from('skills').select().eq('id', id).maybeSingle());
  return publicada !== null && !publicada.scope;
};

export const borrar = (db, id) => resultado(db.from('skills').delete().eq('id', id));
