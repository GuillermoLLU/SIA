import { relacionarEnElBridge } from './ayudantes-bridge.js';
import { faltaElCodigo, peticionDe } from './ayudantes-reglas.js';
import { AVISO, FALTA_EL_CODIGO, FORMULARIO } from './constantes.js';

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-relate-err');
  error.textContent = texto;
  error.hidden = false;
};

const relacionar = async (r, f) => {
  const boton = f.querySelector('[type=submit]');
  if (boton.disabled) return;
  const texto = f.elements.with.value;
  if (faltaElCodigo(texto)) return mostrarError(f, FALTA_EL_CODIGO);
  boton.disabled = true;
  let respuesta;
  try {
    respuesta = await relacionarEnElBridge(r.api, f.dataset.issue, peticionDe(texto));
  } catch (error) {
    boton.disabled = false;
    return mostrarError(f, error.message);
  }
  r.alRelacionar(f.dataset.issue, respuesta.family);
  return r.avisar(AVISO);
};

export const alEnviar = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  relacionar(r, f);
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) f.querySelector('.iss-relate-err').hidden = true;
};
