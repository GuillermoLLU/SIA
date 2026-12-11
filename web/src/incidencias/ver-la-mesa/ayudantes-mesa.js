import { esc } from '../../ui/html.js';
import { crossfade } from '../../ui/crossfade.js';
import { openPicker } from '../../ui/picker.js';
import { mesaDelBridge } from './ayudantes-bridge.js';
import { piezasDe } from './ayudantes-piezas.js';
import { hayQueRepintar } from './ayudantes-reglas.js';
import { mesaHtml, vaciaHtml } from './ayudantes-vista.js';
import { CON_SCROLL, DURA_LA_ENTRADA_MS, ENTRANDO, VENTANA_ABIERTA } from './constantes.js';

export const pintar = (m) => {
  m.alPintar();
  m.enLaMesa = true;
  m.raiz.innerHTML = m.datos.taken ? mesaHtml(piezasDe(m)) : vaciaHtml(m.piezas.cargar(m.datos.remedy));
};

export const ponerseAlDia = async (m) => {
  m.datos = await mesaDelBridge(m.api);
  m.ahora = new Date();
  pintar(m);
};

export const ponerseAlDiaOVolverALaIssue = (m, volver) => (m.enLaMesa ? ponerseAlDia(m) : volver());

const quieta = (m) => !m.enLaMesa || m.ocupadas.some((ocupada) => ocupada()) || openPicker(m.raiz) || m.raiz.querySelector(VENTANA_ABIERTA);

const conScroll = (m) => [m.raiz, ...m.raiz.querySelectorAll(CON_SCROLL)];

const repintarSinMover = (m) => {
  const alturas = conScroll(m).map((el) => el.scrollTop);
  pintar(m);
  conScroll(m).forEach((el, k) => { el.scrollTop = alturas[k] ?? 0; });
};

const alLlegar = (m, nuevos) => {
  if (quieta(m)) return;
  const antes = m.ahora;
  const viejos = m.datos;
  m.datos = nuevos;
  m.ahora = new Date();
  if (hayQueRepintar(nuevos, viejos, m.ahora, antes)) repintarSinMover(m);
};

const refrescar = (m) => {
  if (quieta(m)) return;
  mesaDelBridge(m.api).then((nuevos) => alLlegar(m, nuevos)).catch(() => {});
};

export const alTic = (m) => {
  if (!m.raiz.hidden && document.visibilityState === 'visible') refrescar(m);
};

const entrar = (m) => {
  m.raiz.classList.add(ENTRANDO);
  setTimeout(() => m.raiz.classList.remove(ENTRANDO), DURA_LA_ENTRADA_MS);
};

const ensenar = async (m) => {
  if (!m.datos) {
    await ponerseAlDia(m);
    entrar(m);
    return;
  }
  if (!m.enLaMesa && m.conIssue) return m.alVolverConLaIssue();
  m.ahora = new Date();
  pintar(m);
  entrar(m);
  refrescar(m);
};

export const ensenarONoPoder = (m) => ensenar(m).catch((err) => { m.raiz.innerHTML = `<div class="iss-page"><p class="iss-empty">No se pudieron cargar las incidencias: ${esc(err.message)}</p></div>`; });

export const volverConLoNuevo = async (m, alTenerlo) => {
  const nuevos = await mesaDelBridge(m.api).catch(() => null);
  alTenerlo();
  crossfade(() => {
    if (nuevos) {
      m.datos = nuevos;
      m.ahora = new Date();
    }
    pintar(m);
    m.raiz.scrollTop = 0;
  });
};

export const volverAlPanel = (m) => {
  pintar(m);
  m.raiz.scrollTop = 0;
};

export const dejarPorUnaIssue = (m) => {
  m.enLaMesa = false;
  m.conIssue = true;
};
