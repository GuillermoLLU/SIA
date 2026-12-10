import { abrirMetricas } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

export const conUna = async (t) => {
  const d = abrirMetricas(t), transaccion = d.repositorio.empezar();
  transaccion.guardar(INCIDENCIA);
  transaccion.confirmar();
  await d.copia.publicar('x');
  d.repositorio.guardarJira({ found: [{ key: 'SGA-1', created: '', resolved: '', status: 'Open' }], missing: [] });
  return d;
};
