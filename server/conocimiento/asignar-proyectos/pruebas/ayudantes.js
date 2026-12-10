import { rutaAsignarProyectos } from '../rutas.js';
import { servirConSesion } from '../../../shared/pruebas/ayudantes.js';

export const montarAsignacion = async (t, { falla = null, problemas = [] } = {}) => {
  const pasos = [];
  const asignarProyectos = async (...argumentos) => {
    pasos.push(['asignar', ...argumentos]);
    if (falla) throw falla;
  };
  const sincronizarClaves = async (...argumentos) => {
    pasos.push(['claves', ...argumentos]);
    return problemas;
  };
  const alCambiar = async (who) => { pasos.push(['cambio', who]); };
  const url = await servirConSesion(t, rutaAsignarProyectos(asignarProyectos, sincronizarClaves, alCambiar));
  return { url, pasos };
};
