import { conAcceso } from '../compartido/con-acceso.js';
import { fallo, texto } from '../compartido/respuestas.js';
import { AUTOR, DESCRIPCION, NOMBRE, PARAMETROS, PREFIJO } from './constantes.js';
import { trocear } from './trocear.js';

export const crearGuardarEntrada = ({ base, proyectos, contextosPermitidos, vectorizar }) => ({
  nombre: NOMBRE,
  definicion: { description: DESCRIPCION, inputSchema: PARAMETROS },
  hacer: conAcceso({ base, proyectos }, async ({ context_id: contexto, content, source_type: origen }) => {
    if (!(await contextosPermitidos()).has(contexto)) return fallo(`Sin acceso al contexto ${contexto}: no puedes guardar ahí en este chat.`);
    const trozos = [];
    for (const trozo of trocear(content)) trozos.push({ chunk_text: trozo, chunk_index: trozos.length, embedding: await vectorizar(PREFIJO, trozo) });
    const { data: entrada, error } = await base.from('context_entries').insert({ context_id: contexto, content, source_type: origen, ...AUTOR }).select('id').single();
    if (error) return fallo(`Error creando la entry: ${error.message}`);
    const { error: sinTrozos } = await base.from('context_chunks').insert(trozos.map((trozo) => ({ entry_id: entrada.id, ...trozo })));
    if (sinTrozos) {
      await base.from('context_entries').delete().eq('id', entrada.id);
      return fallo(`Error guardando los chunks (entry revertida): ${sinTrozos.message}`);
    }
    const { count } = await base.from('context_entries').select('*', { count: 'exact', head: true }).eq('context_id', contexto);
    return texto(JSON.stringify({ ok: true, posicion_en_contexto: count, chunks: trozos.length, ref_interna: entrada.id }));
  }),
});
