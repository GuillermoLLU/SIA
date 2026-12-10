import './cuenta-de-copilot.css';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { copiarCodigo, salir } from './ayudantes-cuenta.js';
import { abrir, cancelar, entrar } from './ayudantes-entrada.js';
import { piezas } from './ayudantes-vista.js';
import { SECCION } from './constantes.js';

export const montarCuentaDeCopilot = ({ api, settings, toast, dialogs }) => {
  const vista = { ...piezas(), api, toast, dialogs, sondeo: null, recargas: 0, dichos: 0 };
  const alAbrir = sinRepetir(() => abrir(vista));
  vista.entrar.addEventListener('click', sinRepetir(() => entrar(vista)));
  vista.copiar.addEventListener('click', () => copiarCodigo(vista));
  vista.cancelar.addEventListener('click', sinRepetir(() => cancelar(vista)));
  vista.salir.addEventListener('click', sinRepetir(() => salir(vista)));
  settings.onPane((seccion) => {
    if (seccion === SECCION) alAbrir();
  });
};
