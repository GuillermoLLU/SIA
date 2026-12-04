import { onEscape } from '../../ui/dialog.js';
import { closePickers, openPicker } from '../../ui/picker.js';
import { anotarEnElBridge } from '../compartido/ayudantes-bridge.js';
import { origenDe } from '../compartido/ayudantes-origen.js';
import { camposDe, esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { companerosDelBridge, quedarmelaEnElBridge } from './ayudantes-bridge.js';
import { avisoDeMiMesa, avisoDePrueba, candidatos, faltaParaReasignar } from './ayudantes-reglas.js';
import { formularioHtml } from './ayudantes-vista.js';
import { FORMULARIO, NO_SE_REASIGNO } from './constantes.js';

export const abrir = async (r, escalado, alCerrar) => {
  const personas = candidatos(r.yo, escalado, await companerosDelBridge(r.api));
  Object.assign(r, { id: escalado.id, alCerrar, personas });
  r.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-reasignar">${formularioHtml(escalado.id, { personas, nadie: `Nadie más tiene el conocimiento de ${origenDe(escalado)}` })}</div>`);
  r.raiz.querySelector('#iss-f-comment').focus();
  r.alEscape = onEscape(() => (openPicker(r.raiz) ? closePickers(r.raiz) : alCerrar()));
};

export const cerrar = (r) => {
  r.alEscape?.();
  Object.assign(r, { id: null, alCerrar: null, alEscape: null, personas: [] });
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};

const dePrueba = (r, campos) => {
  const { name } = r.personas.find((persona) => persona.id === campos.to);
  r.alCerrar();
  return r.avisar(avisoDePrueba(name));
};

const fallido = (r, f, boton, error) => {
  if (!f.isConnected) return r.avisar(`${NO_SE_REASIGNO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const quedarmela = async (r, f, campos) => {
  const { id, alCerrar } = r;
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await quedarmelaEnElBridge(r.api, id);
    await anotarEnElBridge(r.api, id, { body: campos.comment.trim() });
  } catch (error) {
    return fallido(r, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await r.alQuedarmela(id);
  return r.avisar(avisoDeMiMesa(id));
};

export const alEnviar = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const campos = camposDe(f);
  const falta = faltaParaReasignar(campos);
  if (falta) return mostrarError(f, `Falta: ${falta}.`);
  if (campos.to !== r.yo.id) return dePrueba(r, campos);
  return quedarmela(r, f, campos);
};
