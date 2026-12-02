import { copiarAcceso } from './ayudantes-acceso.js';
import { bajo, elegidos } from './ayudantes-filas.js';
import { exigirVacia, insertar, insertarConIds, leer } from './ayudantes-tablas.js';

export async function* copiar({ origen, destino, opciones }) {
  await exigirVacia(destino);
  const proyectos = await insertarConIds(destino, 'projects', elegidos(await leer(origen, 'projects', 'id, name, description'), opciones.solo));
  yield `proyectos: ${proyectos.size}`;
  const contextos = await insertarConIds(destino, 'contexts', bajo(await leer(origen, 'contexts', 'id, project_id, name, description'), 'project_id', proyectos));
  yield `contextos: ${contextos.size}`;
  const entradas = await insertarConIds(destino, 'context_entries', bajo(await leer(origen, 'context_entries', 'id, context_id, content, source_type, source_agent, created_by, created_at'), 'context_id', contextos));
  yield `entries: ${entradas.size}`;
  const trozos = bajo(await leer(origen, 'context_chunks', 'entry_id, chunk_text, chunk_index, embedding'), 'entry_id', entradas);
  await insertar(destino, 'context_chunks', trozos);
  yield `chunks: ${trozos.length}`;
  if (opciones.conAcceso) yield await copiarAcceso({ origen, destino, proyectos });
}
