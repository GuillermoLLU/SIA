import { pressStartedIn } from '../../ui/dom.js';
import { destaparPantalla } from '../compartido/tapar.js';
import { sinRepetir } from '../compartido/sin-repetir.js';
import { comprobarEquipo, entrar, queFalta } from './ayudantes.js';
import { bienvenida } from './ayudantes-bienvenida.js';
import { abrirFormulario, activarDev, alternarRecordar, cerrarSiFuera, fallar, montarPantalla, mostrarAviso } from './ayudantes-pantalla.js';
import { COMPROBANDO, SALIDA_MS, SIN_CONEXION } from './constantes.js';

const comprobar = async (p, api) => {
  if (p.modoDev) return abrirFormulario(p);
  const respuesta = await comprobarEquipo(api);
  return respuesta.ok ? abrirFormulario(p) : mostrarAviso(p, respuesta);
};

const salir = async (p, usuario, resolver) => {
  p.form.inert = true;
  if (!usuario.must_change_password) await bienvenida(p.el, usuario);
  p.el.classList.add('leaving');
  setTimeout(() => {
    destaparPantalla(p);
    resolver(usuario);
  }, SALIDA_MS);
};

const tratarEntrada = (p, resolver, respuesta) => {
  if (respuesta.user) return salir(p, respuesta.user, resolver);
  if (respuesta.code && !p.modoDev) return mostrarAviso(p, respuesta);
  p.clave.value = '';
  p.clave.focus();
  return fallar(p, respuesta.error);
};

const enviar = async (p, api, resolver) => {
  const falta = queFalta(p.email.value, p.clave.value);
  if (falta) return fallar(p, falta);
  p.mensaje.textContent = '';
  p.boton.disabled = true;
  const credenciales = { email: p.email.value, password: p.clave.value, remember: p.recordar.getAttribute('aria-checked') === 'true' };
  const respuesta = await entrar(api, credenciales);
  p.boton.disabled = false;
  return respuesta ? tratarEntrada(p, resolver, respuesta) : fallar(p, SIN_CONEXION);
};

const reintentar = async (p, api, evento) => {
  const boton = evento.target.closest('[data-net-retry]');
  if (!boton) return;
  boton.disabled = true;
  boton.textContent = COMPROBANDO;
  await comprobar(p, api);
};

const pulsarS = async (p, api) => {
  if (p.escena.classList.contains('checking')) return;
  p.escena.classList.add('checking');
  await comprobar(p, api);
  p.escena.classList.remove('checking');
};

export const abrirEntrada = ({ api, ...opciones }) => new Promise((resolver) => {
  const p = montarPantalla(opciones);
  const enviarUnaVez = sinRepetir(() => enviar(p, api, resolver));
  p.form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    enviarUnaVez();
  });
  p.form.querySelector('.login-remember').addEventListener('click', () => alternarRecordar(p));
  p.aviso.addEventListener('click', (evento) => reintentar(p, api, evento));
  p.abridor.addEventListener('click', () => pulsarS(p, api));
  const dentro = pressStartedIn(p.el, (objetivo) => p.form.contains(objetivo) || p.aviso.contains(objetivo));
  p.el.addEventListener('click', (evento) => cerrarSiFuera(p, dentro, evento));
  p.dev?.querySelector('.login-dev').addEventListener('click', () => activarDev(p));
  p.abridor.focus();
});
