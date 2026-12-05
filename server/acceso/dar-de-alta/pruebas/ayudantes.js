import { rutaDarDeAlta } from '../rutas.js';
import { servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa } from '../../compartido/pruebas/ayudantes.js';
import { NUEVA } from './constantes.js';

export const montarAlta = async (t, { respuestas = { 'sia-users create': { user: NUEVA } }, fallaAsignar = null, problemas = [] } = {}) => {
  const base = baseFalsa(respuestas);
  const asignadas = [];
  const sincronizadas = [];
  const asignarProyectos = async (...argumentos) => {
    asignadas.push(argumentos);
    if (fallaAsignar) throw fallaAsignar;
  };
  const sincronizarClaves = async (...argumentos) => {
    sincronizadas.push(argumentos);
    return problemas;
  };
  const url = await servirConSesion(t, rutaDarDeAlta(base, asignarProyectos, sincronizarClaves));
  return { url, base, asignadas, sincronizadas };
};
