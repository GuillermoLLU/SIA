import { iniciarSesion } from '../iniciar-sesion.js';
import { asentar, conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../compartido/pruebas/ayudantes-red.js';
import { API_BASE, CORP, EQUIPO_LISTO, LOGO } from './constantes.js';

const pantalla = () => {
  const el = document.querySelector('.lock-gate');
  const form = el?.querySelector('form');
  return {
    el,
    escena: el?.querySelector('.login-stage'),
    abridor: el?.querySelector('.login-open'),
    form,
    aviso: el?.querySelector('.login-warn'),
    email: form?.elements.email,
    clave: form?.elements.password,
    recordar: form?.querySelector('.login-remember .sw'),
    boton: form?.querySelector('.login-go'),
    mensaje: form?.querySelector('.lock-msg'),
    dev: el?.querySelector('.login-dev'),
  };
};

export const abrirInicio = async (t, { rutas = {}, dev = false, movimiento = 'reduce', antes = () => {} } = {}) => {
  const ventana = conDom(t, '<div class="app"></div>', { movimiento });
  antes(ventana);
  const llamadas = redFalsa(t, { ...EQUIPO_LISTO, ...rutas });
  const temas = [];
  const resultado = { usuario: null };
  const entrada = iniciarSesion({ apiBase: API_BASE, logoHtml: LOGO, corpHtml: CORP, dev, pintarTema: () => temas.push('tema') }).then((usuario) => {
    resultado.usuario = usuario;
    return usuario;
  });
  await asentar();
  return { ventana, llamadas, temas, entrada, resultado, p: pantalla() };
};

export const pulsarS = async (p) => {
  p.abridor.click();
  await asentar();
};

export const enviar = async (p, email, clave) => {
  p.email.value = email;
  p.clave.value = clave;
  const evento = new window.Event('submit', { cancelable: true });
  p.form.dispatchEvent(evento);
  await asentar();
  return evento;
};

export const espiarFocos = (t) => {
  const prototipo = window.HTMLElement.prototype;
  const original = prototipo.focus;
  const focos = [];
  prototipo.focus = function enfocar(opciones) {
    focos.push([this, opciones]);
    return original.call(this, opciones);
  };
  t.after(() => { prototipo.focus = original; });
  return focos;
};

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave);

export const pulsarEn = (objetivo) => {
  objetivo.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }));
  objetivo.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
};

export const arrastrar = (desde, hasta) => {
  desde.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }));
  hasta.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
};
