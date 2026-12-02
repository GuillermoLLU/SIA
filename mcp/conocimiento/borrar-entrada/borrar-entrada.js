import { conAcceso } from '../compartido/con-acceso.js';
import { fallo, texto } from '../compartido/respuestas.js';
import { DESCRIPCION, NOMBRE, PARAMETROS } from './constantes.js';

export const crearBorrarEntrada = ({ base, proyectos, contextosPermitidos }) => ({
  nombre: NOMBRE,
  definicion: { description: DESCRIPCION, inputSchema: PARAMETROS },
  hacer: conAcceso({ base, proyectos }, async ({ entry_id: id }) => {
    const { data: entrada } = await base.from('context_entries').select('context_id').eq('id', id).maybeSingle();
    if (!entrada || !(await contextosPermitidos()).has(entrada.context_id)) return fallo(`Sin acceso a la entry ${id} en este chat.`);
    const { error: conTrozos } = await base.from('context_chunks').delete().eq('entry_id', id);
    if (conTrozos) return fallo(`Error eliminando chunks: ${conTrozos.message}`);
    const { error } = await base.from('context_entries').delete().eq('id', id);
    return error ? fallo(`Error eliminando la entry: ${error.message}`) : texto(JSON.stringify({ ok: true, deleted_entry_id: id }));
  }),
});
