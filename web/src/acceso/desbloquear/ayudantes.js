import { crearCasillas } from './casillas.js';
import { AL_ACERTAR_MS, AL_SALIR_MS, TIC_MS } from './constantes.js';
import { resultadoDesbloqueo } from './resultado.js';

const montarPuerta = (logoHtml, corpHtml) => {
  const app = document.querySelector('.app');
  document.body.classList.add('locked');
  app.inert = true;
  const el = document.createElement('div');
  el.id = 'lock-gate';
  el.className = 'lock-gate';
  el.innerHTML = `<div class="lock-card">${logoHtml}<div data-slot="pad"></div><div class="lock-wait" id="lock-wait"></div></div>${corpHtml}`;
  document.body.appendChild(el);
  return { app, el, espera: el.querySelector('#lock-wait'), reloj: 0, cierre: new AbortController() };
};

const colocarCasillas = (puerta, casillas) => {
  casillas.el.id = 'lock-pin';
  casillas.campo.id = 'lock-key';
  puerta.el.querySelector('[data-slot="pad"]').replaceWith(casillas.el);
};

const atraparTeclado = (puerta, casillas) => {
  window.addEventListener('keydown', (evento) => {
    if (puerta.el.contains(evento.target)) return;
    evento.stopImmediatePropagation();
    evento.preventDefault();
    casillas.enfocar();
  }, { capture: true, signal: puerta.cierre.signal });
  puerta.el.addEventListener('keydown', (evento) => evento.stopPropagation());
};

const retenerFoco = (puerta, casillas) => {
  puerta.el.addEventListener('mousedown', (evento) => {
    if (evento.target === casillas.campo) return;
    evento.preventDefault();
    casillas.enfocar();
  });
};

const pedirDesbloqueo = async (api, pin) => {
  try {
    await api('/lock/off', { method: 'POST', body: { key: pin } });
    return { ok: true };
  } catch (error) {
    return { ok: false, status: error.status, data: error.data };
  }
};

const cerrarPuerta = (puerta, resolver) => {
  puerta.cierre.abort();
  puerta.el.remove();
  document.body.classList.remove('locked');
  puerta.app.inert = false;
  resolver();
};

const salir = (puerta, casillas, resolver) => {
  casillas.acertar();
  setTimeout(() => puerta.el.classList.add('leaving'), AL_ACERTAR_MS);
  setTimeout(() => cerrarPuerta(puerta, resolver), AL_SALIR_MS);
};

const contar = (puerta, casillas, cuenta) => {
  if (cuenta.quedan <= 0) {
    clearInterval(puerta.reloj);
    puerta.espera.textContent = '';
    casillas.soltar();
    return;
  }
  puerta.espera.textContent = String(cuenta.quedan);
  cuenta.quedan -= 1;
};

const esperar = (puerta, casillas, segundos) => {
  const cuenta = { quedan: segundos };
  casillas.retener();
  contar(puerta, casillas, cuenta);
  puerta.reloj = setInterval(() => contar(puerta, casillas, cuenta), TIC_MS);
};

const probarPin = async ({ api, puerta, casillas, pin, resolver }) => {
  const resultado = resultadoDesbloqueo(await pedirDesbloqueo(api, pin));
  if (resultado.accion === 'abrir') return salir(puerta, casillas, resolver);
  if (resultado.accion === 'esperar') return esperar(puerta, casillas, resultado.segundos);
  return casillas.fallar();
};

export const abrirPuerta = ({ api, logoHtml, corpHtml, largo }) => new Promise((resolver) => {
  const puerta = montarPuerta(logoHtml, corpHtml);
  const casillas = crearCasillas(largo, (pin) => probarPin({ api, puerta, casillas, pin, resolver }));
  colocarCasillas(puerta, casillas);
  atraparTeclado(puerta, casillas);
  retenerFoco(puerta, casillas);
  casillas.enfocar();
});
