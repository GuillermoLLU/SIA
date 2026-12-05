import { conAcceso } from '../compartido/con-acceso.js';
import { datos, fallo, texto } from '../compartido/respuestas.js';
import { mejores } from './ayudantes.js';
import { DESCRIPCION, NOMBRE, PARAMETROS, PREFIJO, UMBRAL } from './constantes.js';

export const crearBuscarConocimiento = ({ base, proyectos, vectorizar }) => ({
  nombre: NOMBRE,
  definicion: { description: DESCRIPCION, inputSchema: PARAMETROS },
  hacer: conAcceso({ base, proyectos }, async ({ query, top_k: cuantos }) => {
    const vector = await vectorizar(PREFIJO, query);
    const trozos = [];
    for (const proyecto of proyectos) {
      const { data, error } = await base.rpc('match_chunks', { query_embedding: vector, match_threshold: UMBRAL, match_count: cuantos, filter_project_id: proyecto });
      if (error) return fallo(`Error consultando el conocimiento: ${error.message}`);
      trozos.push(...data);
    }
    return trozos.length ? datos(mejores(trozos, cuantos)) : texto('Sin resultados relevantes en la base de conocimiento para esa consulta.');
  }),
});
