import { buscarEnElBridge } from './ayudantes-bridge.js';
import { cifrasDe } from './ayudantes-reglas.js';
import { abrirIssue, cerrarVentana } from './ayudantes-ventana.js';
import { resultadosHtml } from './ayudantes-vista.js';
import { BUSCADOR, ESPERA_AL_ESCRIBIR_MS, FLECHAS, MIN_CIFRAS_PARA_BUSCAR } from './constantes.js';
import { POCAS_CIFRAS_HTML } from './constantes-vista.js';

const lista = (l) => l.raiz.querySelector('[data-incoming-hits]');

const esconder = (l) => {
  const resultados = lista(l);
  if (resultados) resultados.hidden = true;
};

const pintar = (l, html) => {
  const resultados = lista(l);
  resultados.innerHTML = html;
  resultados.hidden = false;
};

const pintarResultados = (l) => {
  const buscador = l.raiz.querySelector(BUSCADOR);
  if (buscador) pintar(l, resultadosHtml(l.resultados, buscador.value, l.activo));
};

const pedir = async (l, q, pedida) => {
  const encontradas = await buscarEnElBridge(l.api, q).catch((error) => { l.avisar(error.message); return []; });
  if (pedida !== l.pedidas) return;
  Object.assign(l, { resultados: encontradas, activo: 0 });
  pintarResultados(l);
};

const buscar = (l, q) => {
  clearTimeout(l.espera);
  const pedida = ++l.pedidas;
  if (cifrasDe(q).length >= MIN_CIFRAS_PARA_BUSCAR) {
    l.espera = setTimeout(() => pedir(l, q, pedida), ESPERA_AL_ESCRIBIR_MS);
    return;
  }
  l.resultados = [];
  if (/\S/.test(q)) pintar(l, POCAS_CIFRAS_HTML);
  else esconder(l);
};

const mover = (l, paso) => {
  const n = l.resultados.length;
  if (!n) return;
  l.activo = (l.activo + paso + n) % n;
  pintarResultados(l);
};

const elegir = (l, id) => {
  esconder(l);
  return abrirIssue(l, id);
};

const vaciar = (l, evento) => {
  evento.preventDefault();
  evento.stopPropagation();
  evento.target.value = '';
  buscar(l, '');
};

export const alEscribir = (l, evento) => {
  if (evento.target.matches(BUSCADOR)) buscar(l, evento.target.value);
};

export const alPulsarTecla = (l, evento) => {
  if (!evento.target.matches(BUSCADOR)) return;
  if (evento.key in FLECHAS) {
    evento.preventDefault();
    return mover(l, FLECHAS[evento.key]);
  }
  if (evento.key === 'Enter') {
    evento.preventDefault();
    const elegido = l.resultados[l.activo];
    if (elegido) elegir(l, elegido.id);
    return;
  }
  if (evento.key === 'Escape' && (evento.target.value || !lista(l).hidden)) vaciar(l, evento);
};

export const alClicar = (l, evento) => {
  const resultado = evento.target.closest('[data-incoming-open]');
  if (resultado) return elegir(l, resultado.dataset.incomingOpen);
  if (!evento.target.closest('.inc-search')) return esconder(l);
  if (evento.target.matches(BUSCADOR) && l.resultados.length) pintarResultados(l);
};

export const ocupada = (l) => {
  const buscador = l.raiz.querySelector(BUSCADOR);
  return Boolean(l.ventana) || Boolean(buscador?.value) || l.raiz.ownerDocument.activeElement === buscador;
};

export const soltar = (l, escuchas) => {
  clearTimeout(l.espera);
  l.suelta = true;
  cerrarVentana(l);
  for (const [tipo, escucha] of Object.entries(escuchas)) l.raiz.removeEventListener(tipo, escucha);
};
