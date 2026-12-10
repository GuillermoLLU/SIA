import { pickClick } from '../../ui/picker.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { piezas } from './ayudantes.js';
import { alPulsarEnLaLista, alPulsarEnLasNotas, cerrarNotas, quitarImagen } from './ayudantes-clics.js';
import { actualizar, alAbrir, mostrar, recargar } from './ayudantes-columna.js';
import { borrar, elegirImagen } from './ayudantes-editor.js';

export const montarGestionDeEnlaces = ({ api, dialogs, settings }) => {
  const e = piezas({ api, dialogs, settings });
  e.alCambiar = () => recargar(e);
  e.lista.addEventListener('click', (evento) => alPulsarEnLaLista(e, evento));
  e.actualizar.addEventListener('click', sinRepetir(() => actualizar(e)));
  e.cerrarNotas.addEventListener('click', () => cerrarNotas(e));
  e.ventanaDeNotas.addEventListener('mousedown', (evento) => alPulsarEnLasNotas(e, evento));
  e.elegir.addEventListener('click', () => e.fichero.click());
  e.quitar.addEventListener('click', () => quitarImagen(e));
  e.fichero.addEventListener('change', () => elegirImagen(e));
  e.cancelar.addEventListener('click', () => settings.showSide(false));
  e.formulario.addEventListener('click', (evento) => pickClick(e.formulario, evento.target));
  e.guardar.addEventListener('click', sinRepetir(() => e.alGuardar()));
  e.eliminar.addEventListener('click', sinRepetir(() => borrar(e)));
  settings.onOpen(() => alAbrir(e));
  return { show: (visible, puedeEditar = false) => mostrar(e, visible, puedeEditar) };
};
