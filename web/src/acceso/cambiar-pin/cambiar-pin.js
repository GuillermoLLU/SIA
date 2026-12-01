import { LARGO_PIN, MARCADO } from './constantes.js';
import { sinRepetir } from '../compartido/sin-repetir.js';
import { alPulsarIntro, camposDe, guardarPin, refrescar } from './ayudantes.js';

export const montarCambiarPin = ({ api, toast, settings, panel }) => {
  panel.innerHTML = MARCADO;
  const campos = camposDe(panel);
  const forma = { largo: LARGO_PIN };
  const guardar = sinRepetir(() => guardarPin({ api, toast, campos, forma }));
  settings.onOpen(() => refrescar(api, campos, forma));
  campos.guardar.addEventListener('click', guardar);
  for (const campo of [campos.actual, campos.nuevo, campos.repetido]) alPulsarIntro(campo, guardar);
};
