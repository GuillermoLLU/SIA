import { resultado } from '../compartido/resultado.js';

export const leerSkill = (db, id) => resultado(db.from('skills').select().eq('id', id).maybeSingle());

export const leerFicheros = (db, id) => resultado(db.from('skill_files').select().eq('skill_id', id).order('path'));
