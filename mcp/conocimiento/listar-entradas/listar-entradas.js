import { conAcceso } from '../compartido/con-acceso.js';
import { datos, fallo } from '../compartido/respuestas.js';
import { leerEntradas } from './ayudantes.js';
import { DESCRIPCION, NOMBRE, PARAMETROS } from './constantes.js';

export const crearListarEntradas = ({ base, proyectos, contextosPermitidos }) => ({
  nombre: NOMBRE,
  definicion: { description: DESCRIPCION, inputSchema: PARAMETROS },
  hacer: conAcceso({ base, proyectos }, async ({ context_id: contexto }) => {
    if (!(await contextosPermitidos()).has(contexto)) return fallo(`Sin acceso al contexto ${contexto} en este chat.`);
    const { data, error } = await leerEntradas(base, contexto);
    return error ? fallo(`Error listando entries: ${error.message}`) : datos(data.map((entrada, i) => ({ n: i + 1, ...entrada })));
  }),
});
