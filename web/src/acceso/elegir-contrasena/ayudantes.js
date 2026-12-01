import { shake } from '../../ui/net-warning-view.js';
import { destaparPantalla, taparPantalla } from '../compartido/tapar.js';
import { FALTA_CLAVE, FALTA_REPETIDA, NO_CAMBIA, NO_COINCIDEN, SALIDA_MS, SIN_CONEXION } from './constantes.js';

const marcado = (logoHtml, corpHtml) => `<form class="lock-card login-card login-password" novalidate>
    ${logoHtml}
    <input class="settings-input login-input" name="password" type="password" placeholder="Contraseña nueva" autocomplete="new-password" />
    <input class="settings-input login-input" name="repeat" type="password" placeholder="Repítela" autocomplete="new-password" />
    <p class="login-hint">Mínimo 6 caracteres.</p>
    <button class="lab-btn primary login-go" type="submit">Guardar y entrar</button>
    <div class="lock-msg" role="alert"></div>
  </form>${corpHtml}`;

export const montarEleccion = (logoHtml, corpHtml) => {
  const { app, el } = taparPantalla(marcado(logoHtml, corpHtml));
  const form = el.querySelector('form');
  return { app, el, form, clave: form.elements.password, repetida: form.elements.repeat, boton: form.querySelector('.login-go'), mensaje: form.querySelector('.lock-msg') };
};

const problemaEleccion = (clave, repetida) => {
  if (!clave.trim()) return FALTA_CLAVE;
  if (!repetida.trim()) return FALTA_REPETIDA;
  return clave === repetida ? null : NO_COINCIDEN;
};

const fallar = (p, texto) => {
  p.mensaje.textContent = texto;
  shake(p.form);
};

const salir = (p, resolver) => {
  p.el.classList.add('leaving');
  setTimeout(() => {
    destaparPantalla(p);
    resolver();
  }, SALIDA_MS);
};

const cambiar = async (api, clave) => {
  try {
    await api('/auth/password', { method: 'POST', body: { password: clave } });
    return null;
  } catch (error) {
    return error.status ? error.data.error || NO_CAMBIA : SIN_CONEXION;
  }
};

export const guardar = async (p, api, resolver) => {
  const problema = problemaEleccion(p.clave.value, p.repetida.value);
  if (problema) return fallar(p, problema);
  p.boton.disabled = true;
  p.mensaje.textContent = '';
  const rechazo = await cambiar(api, p.clave.value);
  p.boton.disabled = false;
  return rechazo ? fallar(p, rechazo) : salir(p, resolver);
};
