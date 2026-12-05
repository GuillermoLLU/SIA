import { esc } from '../../ui/html.js';
import { netWarningHtml, shake } from '../../ui/net-warning-view.js';
import { taparPantalla } from '../compartido/tapar.js';
import { ultimoEmail } from './ayudantes.js';
import { DEV_ACTIVO, MARCADO_DEV } from './constantes.js';

const marcado = ({ logoHtml, corpHtml }, email) => `<div class="login-stage">
<button class="login-open" type="button" aria-label="Iniciar sesión">${logoHtml}</button>
<form class="lock-card login-card" novalidate inert>
  <h1 class="login-title">SIA</h1>
  <input class="settings-input login-input" name="email" type="email" placeholder="Email" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(email)}" />
  <input class="settings-input login-input" name="password" type="password" placeholder="Contraseña" autocomplete="current-password" />
  <button class="lab-btn primary login-go" type="submit">Iniciar sesión</button>
  <div class="login-remember">
    <span>Mantener la sesión</span>
    <button type="button" class="sw" role="switch" aria-checked="true" aria-label="Mantener la sesión"><span class="knob"></span></button>
  </div>
  <div class="lock-msg" role="alert"></div>
</form>
<div class="lock-card login-card login-warn net-warn" role="alert" inert></div>
</div>${corpHtml}
`;

export const montarPantalla = (opciones) => {
  const { app, el } = taparPantalla(marcado(opciones, ultimoEmail()));
  if (opciones.dev) el.insertAdjacentHTML('beforeend', MARCADO_DEV);
  const escena = el.querySelector('.login-stage');
  const form = escena.querySelector('form');
  return {
    app,
    el,
    escena,
    form,
    abridor: escena.querySelector('.login-open'),
    aviso: escena.querySelector('.login-warn'),
    email: form.elements.email,
    clave: form.elements.password,
    recordar: form.querySelector('.login-remember .sw'),
    boton: form.querySelector('.login-go'),
    mensaje: form.querySelector('.lock-msg'),
    dev: el.querySelector('.login-dev-tip'),
    modoDev: false,
  };
};

const marcarDev = (p, estado) => {
  p.dev.classList.toggle('shown', estado === 'warn' || p.modoDev);
  p.dev.inert = estado !== 'warn';
};

const poner = (p, estado) => {
  p.escena.classList.toggle('open', estado === 'form');
  p.escena.classList.toggle('warn', estado === 'warn');
  p.abridor.inert = estado !== 'closed';
  p.form.inert = estado !== 'form';
  p.aviso.inert = estado !== 'warn';
  if (p.dev) marcarDev(p, estado);
};

const limpiar = (p) => {
  p.clave.value = '';
  p.mensaje.textContent = '';
};

export const abrirFormulario = (p) => {
  poner(p, 'form');
  (p.email.value ? p.clave : p.email).focus({ preventScroll: true });
};

const cerrarFormulario = (p) => {
  poner(p, 'closed');
  limpiar(p);
  p.abridor.focus({ preventScroll: true });
};

export const mostrarAviso = (p, respuesta) => {
  const otraVez = p.escena.classList.contains('warn');
  p.aviso.innerHTML = netWarningHtml(respuesta);
  poner(p, 'warn');
  limpiar(p);
  if (otraVez) shake(p.aviso);
  p.aviso.querySelector('[data-net-retry]').focus({ preventScroll: true });
};

export const fallar = (p, texto) => {
  p.mensaje.textContent = texto;
  shake(p.form);
};

export const activarDev = (p) => {
  p.modoDev = true;
  p.dev.classList.add('on');
  p.dev.querySelector('.login-dev').textContent = DEV_ACTIVO;
  abrirFormulario(p);
};

const esFuera = (p, objetivo) => ![p.form, p.aviso, p.abridor].some((zona) => zona.contains(objetivo)) && !objetivo.closest('.login-dev');

export const cerrarSiFuera = (p, dentro, evento) => {
  const abierta = p.escena.classList.contains('open') || p.escena.classList.contains('warn');
  if (abierta && !dentro() && esFuera(p, evento.target)) cerrarFormulario(p);
};

export const alternarRecordar = (p) => {
  p.recordar.setAttribute('aria-checked', String(p.recordar.getAttribute('aria-checked') !== 'true'));
};
