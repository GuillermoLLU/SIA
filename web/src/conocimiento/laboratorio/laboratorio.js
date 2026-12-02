import { pickClick } from '../../ui/picker.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { piezas } from './ayudantes.js';
import { eliminar, enExclusiva, guardar, publicar, volver } from './ayudantes-acciones.js';
import { actualizar, mostrar, refrescar } from './ayudantes-catalogo.js';
import { alEscribir } from './ayudantes-editor.js';

export const montarLaboratorio = ({ api, dialogs, permisos, alActualizar, alAbrir, alVolver }) => {
  const e = piezas({ api, dialogs, permisos, alActualizar, alAbrir, alVolver });
  e.trabajo.addEventListener('click', (evento) => pickClick(e.trabajo, evento.target));
  e.actualizar.addEventListener('click', sinRepetir(() => actualizar(e)));
  e.texto.addEventListener('input', () => alEscribir(e));
  e.guardar.addEventListener('click', () => enExclusiva(e, guardar));
  e.publicar.addEventListener('click', () => enExclusiva(e, publicar));
  e.eliminar.addEventListener('click', () => enExclusiva(e, eliminar));
  e.volver.addEventListener('click', sinRepetir(() => volver(e)));
  return { mostrar: () => mostrar(e), refrescar: () => refrescar(e) };
};
