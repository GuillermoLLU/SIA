import { elegirContrasena } from '../elegir-contrasena.js';
import { asentar, conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../compartido/pruebas/ayudantes-red.js';
import { API_BASE, CAMBIAR, CORP, LOGO } from './constantes.js';

export const abrirEleccion = async (t, { usuario = CAMBIAR, rutas = {}, token = '' } = {}) => {
  const ventana = conDom(t);
  ventana.sessionStorage.setItem('sia-auth', token);
  const llamadas = redFalsa(t, rutas);
  const temas = [];
  const resultado = { usuario: null };
  elegirContrasena({ usuario, apiBase: API_BASE, logoHtml: LOGO, corpHtml: CORP, pintarTema: () => temas.push('tema') }).then((elegido) => {
    resultado.usuario = elegido;
  });
  await asentar();
  const el = document.querySelector('.lock-gate');
  const form = el?.querySelector('form');
  return { llamadas, temas, resultado, p: { el, form, clave: form?.elements.password, repetida: form?.elements.repeat, boton: form?.querySelector('.login-go'), mensaje: form?.querySelector('.lock-msg') } };
};

export const guardar = async (p, clave, repetida) => {
  p.clave.value = clave;
  p.repetida.value = repetida;
  const evento = new window.Event('submit', { cancelable: true });
  p.form.dispatchEvent(evento);
  await asentar();
  return evento;
};
