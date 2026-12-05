import { resolverEnElBridge } from './ayudantes-bridge.js';
import { guardarLoPendiente } from './ayudantes-borrador.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { mostrarError } from './ayudantes-formulario.js';
import { terminarDeResolver } from './ayudantes-informe.js';
import { siguiente } from './ayudantes-pasos.js';
import { FORMULARIO, SIN_INFORME, ULTIMO } from './constantes.js';

const confirmar = async (r, f, boton) => {
  boton.disabled = true;
  const id = r.abierta;
  const campos = camposDe(f);
  guardarLoPendiente(r);
  await terminarDeResolver(r, f, r.guardando.then(() => resolverEnElBridge(r.api, id, campos)));
  boton.disabled = false;
};

const faltaElInforme = (r, f) => {
  mostrarError(f, SIN_INFORME);
  f.querySelector('[data-rep-text]').focus();
};

const enviar = (r, f) => {
  if (Number(f.dataset.step) < ULTIMO) return siguiente(r, f);
  const boton = f.querySelector('[data-confirm-send]');
  if (boton.disabled || boton.hidden) return;
  return (/\S/.test(f.querySelector('[data-rep-text]').textContent) ? confirmar : faltaElInforme)(r, f, boton);
};

export const alEnviar = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  enviar(r, f);
};
