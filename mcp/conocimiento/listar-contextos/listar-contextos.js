import { conAcceso } from '../compartido/con-acceso.js';
import { datos, fallo } from '../compartido/respuestas.js';
import { COLUMNAS, DESCRIPCION, NOMBRE } from './constantes.js';

export const crearListarContextos = ({ base, proyectos }) => ({
  nombre: NOMBRE,
  definicion: { description: DESCRIPCION },
  hacer: conAcceso({ base, proyectos }, async () => {
    const { data, error } = await base.from('contexts').select(COLUMNAS).in('project_id', proyectos).order('id');
    return error ? fallo(`Error listando contextos: ${error.message}`) : datos(data);
  }),
});
