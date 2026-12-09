import { onEscape } from '../../ui/dialog.js';
import { closePickers, openPicker } from '../../ui/picker.js';
import { buscarEnElBridge, detalleDelBridge, notaEnElBridge, planDelBridge, relacionarEnElBridge } from './ayudantes-bridge.js';
import { avisoDeRelacionar, conLaElegida, filtrosCon } from './ayudantes-reglas.js';
import { detalleHtml, ventanaHtml } from './ayudantes-vista.js';
import { ANTECEDENTES, CAMPOS, LOS_DEL_GRUPO, PAUSA_MS, RECURRENCIA, SIN_ANTECEDENTES, SIN_RECURRENCIA, VENTANA } from './constantes.js';

// La ventana de «Buscar relaciones», en el paso que toca: la recurrencia y, hecha, los antecedentes (b.estado: { paso,
// issue, busqueda, elegidas, ocupada, error, plan } con la ventana abierta; si no, null)
const ventana = (b) => b.raiz.querySelector(VENTANA);
const cajaDelDetalle = (b) => b.raiz.querySelector('[data-rel-detail-box]');
const conDetalle = (b) => Boolean(cajaDelDetalle(b) && !cajaDelDetalle(b).hidden);

// repintar, sin perder lo que se escribe en las palabras clave ni su foco
const pintar = (b) => {
  const escribiendo = document.activeElement?.name === CAMPOS.palabras;
  ventana(b).innerHTML = ventanaHtml(b.estado);
  const palabras = ventana(b).querySelector(`[name="${CAMPOS.palabras}"]`);
  if (b.escrito !== null) palabras.value = b.escrito;
  if (escribiendo) palabras.focus();
};
const cambiar = (b, cambio) => {
  if (!b.estado) return;
  b.estado = { ...b.estado, ...cambio };
  pintar(b);
};

export const cerrar = (b) => {
  clearTimeout(b.pausa);
  b.quitarEscape?.();
  ventana(b)?.remove();
  Object.assign(b, { estado: null, escrito: null, quitarEscape: null });
};

const cerrarElDetalle = (b) => {
  const caja = cajaDelDetalle(b);
  caja.hidden = true;
  caja.innerHTML = '';
};
const volverAlListado = (b) => {
  if (!b.estado.ocupada) cambiar(b, { plan: null, error: '' });
};
// Escape: cierra el selector abierto, el plan, el detalle o la ventana, por ese orden
const alEscape = (b) => {
  if (openPicker(b.raiz)) return closePickers(b.raiz);
  if (b.estado.plan) return volverAlListado(b);
  return conDetalle(b) ? cerrarElDetalle(b) : cerrar(b);
};

// buscar con unos filtros (null: los del método); lo que llega tarde, o ya con otra issue, no cuenta
const buscar = async (b, paso, filtros) => {
  const issue = b.issueAbierta();
  b.pedida += 1;
  const pedida = b.pedida;
  const busqueda = await buscarEnElBridge(b.api, paso, issue.id, filtros);
  return pedida === b.pedida && b.issueAbierta() === issue ? busqueda : null;
};

export const abrir = async (b, paso, boton) => {
  if (boton) boton.disabled = true;
  try {
    const busqueda = await buscar(b, paso, null);
    if (!busqueda) return;
    cerrar(b);
    b.estado = { paso, issue: b.issueAbierta(), busqueda, elegidas: new Set(), ocupada: false, error: '', plan: null };
    b.raiz.insertAdjacentHTML('beforeend', '<div class="iss-modal" data-marca="ventana-de-relaciones"></div>');
    pintar(b);
    b.quitarEscape = onEscape(() => alEscape(b));
  } catch (error) {
    b.avisarDelFallo(error.message);
  } finally {
    if (boton) boton.disabled = false;
  }
};

const rebuscar = async (b, cambio) => {
  const { paso, busqueda } = b.estado;
  try {
    const nueva = await buscar(b, paso, filtrosCon(busqueda, paso, b.escrito, cambio));
    if (nueva) cambiar(b, { busqueda: nueva, error: '' });
  } catch (error) {
    cambiar(b, { error: error.message });
  }
};

// el plan para confirmar; padre: la elegida en un grupo nuevo
const pedirElPlan = async (b, padre = '') => {
  const { paso, issue, elegidas, busqueda, ocupada } = b.estado;
  if (ocupada || !elegidas.size) return;
  cambiar(b, { ocupada: true, error: '' });
  try {
    cambiar(b, { ocupada: false, plan: await planDelBridge(b.api, paso, issue.id, { to: [...elegidas], parent: padre, days: busqueda.days }) });
  } catch (error) {
    cambiar(b, { ocupada: false, error: error.message });
  }
};

// Hecha la recurrencia, si faltan los antecedentes, su ventana
const despuesDe = async (b, paso, siguiente) => {
  if (paso === RECURRENCIA && siguiente) await abrir(b, ANTECEDENTES);
};

const relacionar = async (b) => {
  const { paso, issue, elegidas, busqueda, plan } = b.estado;
  cambiar(b, { ocupada: true, error: '' });
  let hecho;
  try {
    hecho = await relacionarEnElBridge(b.api, paso, issue.id, { to: [...elegidas], parent: plan.kind === 'new' ? plan.parent : '', days: busqueda.days });
  } catch (error) {
    cambiar(b, { ocupada: false, error: error.message });
    return;
  }
  cerrar(b);
  await b.alRelacionar(issue.id);
  b.avisar(avisoDeRelacionar(hecho));
  await despuesDe(b, paso, hecho.next);
};

// una nota del paso sin relacionar: «Sin recurrencia», «Sin antecedentes» (con el periodo buscado) o los del grupo
const anotar = async (b, boton, ruta, aviso) => {
  const { paso, issue, busqueda } = b.estado;
  boton.disabled = true;
  let hecho;
  try {
    hecho = await notaEnElBridge(b.api, issue.id, ruta, paso === ANTECEDENTES ? { days: busqueda.days } : {});
  } catch (error) {
    boton.disabled = false;
    cambiar(b, { error: error.message });
    return;
  }
  cerrar(b);
  await b.alRelacionar(issue.id);
  b.avisar(hecho.warning || aviso);
  await despuesDe(b, paso, hecho.next);
};

const abrirElDetalle = async (b, boton) => {
  const id = boton.dataset.relDetail;
  const tarjeta = b.estado.busqueda.candidates.find((c) => c.id === id);
  boton.disabled = true;
  try {
    const { issue } = await detalleDelBridge(b.api, id);
    const caja = cajaDelDetalle(b);
    caja.innerHTML = detalleHtml(issue, tarjeta);
    caja.hidden = false;
  } catch (error) {
    cambiar(b, { error: error.message });
  } finally {
    boton.disabled = false;
  }
};

// los filtros (ui/picker.js lanza «input» en su campo oculto) buscan con todos; las palabras clave, tras una pausa
export const alCambiarUnFiltro = (b, e) => {
  if (!b.estado) return;
  const { name, value } = e.target;
  if (name === CAMPOS.palabras) {
    b.escrito = value;
    clearTimeout(b.pausa);
    b.pausa = setTimeout(() => rebuscar(b, { q: value.trim() }), PAUSA_MS);
    return;
  }
  const cambio = { [CAMPOS.centro]: { center: value }, [CAMPOS.modulo]: { module: value }, [CAMPOS.periodo]: { days: value } }[name];
  if (cambio) rebuscar(b, cambio);
};

// marcar una candidata o, en el plan de un grupo nuevo, elegir otra padre (el plan se vuelve a pedir)
export const alElegir = (b, e) => {
  if (!b.estado) return;
  if (e.target.name === CAMPOS.padre) pedirElPlan(b, e.target.value);
  else if (e.target.name === CAMPOS.elegida) cambiar(b, { elegidas: conLaElegida(b.estado.elegidas, e.target.value, e.target.checked), error: '' });
};

// Intro en las palabras clave busca ya; si no, «Relacionar» pide el plan
export const alEnviar = (b, e) => {
  if (!e.target.matches('[data-rel-form]')) return;
  e.preventDefault();
  if (document.activeElement?.name !== CAMPOS.palabras) {
    pedirElPlan(b);
    return;
  }
  clearTimeout(b.pausa);
  rebuscar(b, { q: (b.escrito ?? '').trim() });
};

const RUTAS_DE_LA_NOTA = { recurrence: ['recurrence/none', SIN_RECURRENCIA], background: ['background/none', SIN_ANTECEDENTES] };

export const alPulsar = (b, e) => {
  const abre = e.target.closest('[data-rel-open]');
  if (abre) return abrir(b, abre.dataset.step, abre);
  if (!b.estado) return null;
  const t = e.target;
  const detalle = t.closest('[data-rel-detail]');
  if (detalle) return abrirElDetalle(b, detalle);
  if (t.closest('[data-rel-detail-back]')) return cerrarElDetalle(b);
  if (t.closest('[data-rel-confirm-back]')) return volverAlListado(b);
  if (t.closest('[data-rel-confirm]')) return relacionar(b);
  if (t.closest('[data-rel-reset]')) {
    b.escrito = null;
    return rebuscar(b, { center: b.estado.busqueda.method.center, module: b.estado.busqueda.method.module, q: '' });
  }
  const sinNada = t.closest('[data-rel-none]');
  if (sinNada) return anotar(b, sinNada, ...RUTAS_DE_LA_NOTA[b.estado.paso]);
  const delGrupo = t.closest('[data-rel-register]');
  return delGrupo ? anotar(b, delGrupo, 'background/register', LOS_DEL_GRUPO) : null;
};
