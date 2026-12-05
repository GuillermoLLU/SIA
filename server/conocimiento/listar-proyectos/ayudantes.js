import { conEstado } from '../../shared/con-estado.js';

export const listarProyectos = async (db, leerTodo) => {
  const respuestas = await Promise.all([
    db.from('projects').select().order('name'),
    db.from('contexts').select(),
    leerTodo(() => db.from('context_entries').select().order('id')),
  ]);
  const fallo = respuestas.find((respuesta) => respuesta.error);
  if (fallo) throw conEstado(500, fallo.error.message);
  const [proyectos, contextos, entradas] = respuestas.map((respuesta) => respuesta.data);
  const proyectoDe = new Map(contextos.map((contexto) => [contexto.id, contexto.project_id]));
  const porProyecto = Map.groupBy(entradas, (entrada) => proyectoDe.get(entrada.context_id));
  return proyectos.map((proyecto) => ({ id: proyecto.id, name: proyecto.name, entries: porProyecto.get(proyecto.id)?.length ?? 0 }));
};
