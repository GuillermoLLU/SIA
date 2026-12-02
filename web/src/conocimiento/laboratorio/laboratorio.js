import { pickClick } from '../../ui/picker.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { piezas } from './ayudantes.js';
import { eliminar, guardar, publicar, volver } from './ayudantes-acciones.js';
import { actualizar, alRevisarPermisos, mostrar } from './ayudantes-catalogo.js';
import { alEscribir } from './ayudantes-editor.js';
import { enSuTurno, siEstaLibre } from './ayudantes-turnos.js';

export const montarLaboratorio = ({ api, dialogs, permisos, alActualizar, alAbrir, alVolver }) => {
  const e = piezas({ api, dialogs, permisos, alActualizar, alAbrir, alVolver });
  e.trabajo.addEventListener('click', (evento) => pickClick(e.trabajo, evento.target));
  e.actualizar.addEventListener('click', sinRepetir(() => actualizar(e)));
  e.texto.addEventListener('input', () => alEscribir(e));
  e.guardar.addEventListener('click', () => siEstaLibre(e, () => guardar(e, e.abierta)));
  e.publicar.addEventListener('click', () => siEstaLibre(e, () => publicar(e, e.abierta)));
  e.eliminar.addEventListener('click', () => siEstaLibre(e, () => eliminar(e, e.abierta)));
  e.volver.addEventListener('click', () => {
    const { abierta } = e;
    enSuTurno(e, () => volver(e, abierta));
  });
  return { mostrar: () => mostrar(e), alRevisarPermisos: (revision) => alRevisarPermisos(e, revision) };
};
