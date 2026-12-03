import { randomUUID } from 'node:crypto';
import { conEstado } from '../../shared/con-estado.js';
import { MAX_NOMBRE, PREFIJO_DEL_TOKEN, YA_EXISTE } from './constantes.js';

const largo = (texto) => [...texto.trim()].length;

export const nombreValido = (nombre) => typeof nombre === 'string' && largo(nombre) >= 1 && largo(nombre) <= MAX_NOMBRE;

const primerFallo = async (pasos) => {
  for (const paso of pasos) {
    const { error } = await paso();
    if (error) return error;
  }
  return null;
};

const yaExiste = async (db, nombre) => {
  const { data, error } = await db.from('projects').select();
  if (error) throw conEstado(500, error.message);
  return data.some((proyecto) => proyecto.name.toLowerCase() === nombre.toLowerCase());
};

const deshacer = async (db, token, id) => {
  await db.from('access_groups').delete().eq('token', token);
  await db.from('projects').delete().eq('id', id);
};

export const crearProyecto = async (db, nombre) => {
  if (await yaExiste(db, nombre)) throw conEstado(409, YA_EXISTE);
  const { data: proyecto, error } = await db.from('projects').insert({ name: nombre, description: `Conocimiento de ${nombre}` }).select().single();
  if (error) throw conEstado(500, error.message);
  const token = `${PREFIJO_DEL_TOKEN}${randomUUID()}`;
  const fallo = await primerFallo([
    () => db.from('access_groups').insert({ token, name: nombre }),
    () => db.from('access_grants').insert({ token, project_id: proyecto.id }),
    () => db.from('contexts').insert({ project_id: proyecto.id, name: nombre, description: `Contexto inicial de ${nombre}` }),
  ]);
  if (!fallo) return { id: proyecto.id, name: proyecto.name, entries: 0 };
  await deshacer(db, token, proyecto.id);
  throw conEstado(500, fallo.message);
};
