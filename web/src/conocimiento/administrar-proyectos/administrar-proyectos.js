import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { alPulsarEnLaLista, crearProyecto, piezas, recargar } from './ayudantes.js';

export const montarAdministracionDeProyectos = ({ api, dialogs, toast, settings }) => {
  const vista = piezas({ api, dialogs, toast });
  const crear = sinRepetir(() => crearProyecto(vista));
  vista.boton.addEventListener('click', crear);
  vista.nombre.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') crear();
  });
  vista.lista.addEventListener('click', (evento) => alPulsarEnLaLista(vista, evento));
  vista.caja.addEventListener('click', () => recargar(vista));
  settings.onOpen(() => setStatus(vista.estado, ''));
};
