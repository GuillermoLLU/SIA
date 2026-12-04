import { esc } from '../../ui/html.js';
import { pickClick } from '../../ui/picker.js';
import { colaDelBridge } from './ayudantes-bridge.js';
import { alternar, deCuandoEs } from './ayudantes-reglas.js';
import { backlogHtml, paginaHtml, recargaHtml } from './ayudantes-vista.js';
import { BUSCADOR, FILA, RECARGA, REGLA, SIN_ACTUALIZAR, SIN_CARGAR, SIN_FILTRO, SIN_FOTO_HTML, SIN_ORDENAR, TARJETA, TODAS } from './constantes.js';

export const pintar = (b) => {
  b.raiz.innerHTML = b.datos.taken ? backlogHtml(b) : paginaHtml(SIN_FOTO_HTML);
};

const asentarLaRecarga = (b) => {
  const boton = b.raiz.querySelector(RECARGA);
  if (!boton) return pintar(b);
  const foto = deCuandoEs(b.datos.taken, b.ahora);
  boton.disabled = false;
  boton.classList.toggle('stale', foto.stale);
  boton.innerHTML = recargaHtml(false, foto);
};

const terminar = (b, antes) => {
  b.cargando = false;
  if (antes && JSON.stringify(b.datos) === antes) return asentarLaRecarga(b);
  if (b.datos) pintar(b);
};

export const ponerseAlDia = async (b) => {
  b.cargando = true;
  const antes = b.datos && JSON.stringify(b.datos);
  b.ahora = new Date();
  if (b.datos) pintar(b);
  try {
    b.datos = await colaDelBridge(b.api, b.regla);
    b.regla = b.datos.rule;
    b.ahora = new Date();
  } finally {
    terminar(b, antes);
  }
};

export const ensenar = (b) => ponerseAlDia(b).catch((error) => {
  b.raiz.innerHTML = paginaHtml(`<p class="bl-empty" data-marca="backlog-sin-cargar">${SIN_CARGAR}${esc(error.message)}</p>`);
});

export const alBuscar = (b, e) => {
  if (!e.target.matches(BUSCADOR)) return;
  b.filtro = { ...b.filtro, q: e.target.value };
  const cursor = e.target.selectionStart;
  pintar(b);
  const buscador = b.raiz.querySelector(BUSCADOR);
  buscador.focus();
  buscador.setSelectionRange(cursor, cursor);
};

export const alElegirRegla = (b, e) => {
  if (e.target.name !== REGLA) return;
  b.regla = e.target.value;
  ponerseAlDia(b).catch((error) => b.avisar(`${SIN_ORDENAR}${error.message}`));
};

const alPulsarTarjeta = (b, tarjeta) => {
  const { key, value } = tarjeta.dataset;
  b.filtro = key === TODAS ? { ...SIN_FILTRO } : alternar(b.filtro, key, value);
  pintar(b);
};

export const alPulsar = (b, e) => {
  if (e.detail > 1 || pickClick(b.raiz, e.target)) return;
  const fila = e.target.closest(FILA);
  if (fila) return b.alPulsarFila(fila.dataset.id);
  if (e.target.closest(RECARGA)) return ponerseAlDia(b).catch((error) => b.avisar(`${SIN_ACTUALIZAR}${error.message}`));
  const tarjeta = e.target.closest(TARJETA);
  if (tarjeta) alPulsarTarjeta(b, tarjeta);
};
