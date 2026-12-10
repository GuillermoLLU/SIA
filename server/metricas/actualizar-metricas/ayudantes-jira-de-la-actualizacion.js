import { hayQuePedir } from './ayudantes.js';

export const sincronizarJira = async ({ carga, copia, repositorio, jira }, claves) => {
  const guardados = repositorio.ticketsDeJira();
  const pedir = claves.filter((clave) => hayQuePedir(guardados.get(clave), clave));
  const avance = carga.avanzar({ phase: 'jira', done: 0, total: pedir.length });
  try {
    if (pedir.length) repositorio.guardarJira(await jira.tickets(pedir, { conHistorial: new Set(pedir), alAvanzar: (hechas) => { avance.done = hechas; } }));
    return copia.metaDeJira();
  } catch (error) {
    return copia.metaDeJira(error.message);
  }
};
