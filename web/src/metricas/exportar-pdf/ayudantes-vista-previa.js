import { sinRepetir } from '../../ui/sin-repetir.js';
import { anadirTexto, barraDePestanas, correrUna, moverA } from './ayudantes-pestanas.js';
import { esperaHtml } from './ayudantes-ventana.js';
import { partesDelInforme } from './ayudantes-informe.js';
import { documentoDe } from './ayudantes-documento.js';
import { marcoCon } from './ayudantes-marco.js';
import { guardarElPdf, sePuedeGuardar } from './ayudantes-pdf.js';

const pieza = (vista, selector) => vista.fondo.querySelector(selector);

const alCargar = (vista, marco) => {
  if (marco !== vista.marco) return;
  pieza(vista, '.mt-preview-wait').remove();
  marco.classList.remove('mt-preview-loading');
  marco.style.height = `${marco.contentDocument.documentElement.scrollHeight}px`;
  pieza(vista, '[data-print]').disabled = false;
};

const pintarLaBarra = (vista) => {
  pieza(vista, '[data-tabs]').innerHTML = barraDePestanas(vista);
};

const componerElInforme = (vista) => {
  vista.partes = partesDelInforme(vista.contenidoDe(vista.claves), new URL(vista.logo, document.baseURI).href);
  pieza(vista, '#mt-preview-title').textContent = `Vista previa · ${vista.partes.titulo}`;
  pieza(vista, '[data-print]').disabled = true;
  if (!pieza(vista, '.mt-preview-wait')) pieza(vista, '.mt-preview-body').insertAdjacentHTML('afterbegin', esperaHtml(vista.logo));
  vista.marco?.remove();
  vista.marco = marcoCon(documentoDe(vista.partes, vista.vars), (marco) => alCargar(vista, marco));
  vista.marco.title = vista.partes.titulo;
  vista.marco.className = 'mt-preview-sheet mt-preview-loading';
  vista.marco.dataset.marca = 'informe-de-la-vista-previa';
  pieza(vista, '[data-sheet]').append(vista.marco);
};

const pintar = (vista) => {
  pintarLaBarra(vista);
  componerElInforme(vista);
};

const reordenar = (vista, claves) => {
  if (claves === vista.claves) return false;
  vista.claves = claves;
  pintar(vista);
  return true;
};

const mostrarLaLista = (vista, abierta) => {
  const lista = pieza(vista, '[data-add-pick] .pick-list');
  if (!lista) return;
  lista.hidden = !abierta;
  pieza(vista, '[data-add-btn]').setAttribute('aria-expanded', String(abierta));
};

const marcar = (vista, opcion) => {
  const clave = opcion.dataset.addOpt;
  if (vista.anadiendo.has(clave)) vista.anadiendo.delete(clave);
  else vista.anadiendo.add(clave);
  opcion.classList.toggle('mt-on', vista.anadiendo.has(clave));
  opcion.setAttribute('aria-selected', String(vista.anadiendo.has(clave)));
  const aplicar = pieza(vista, '[data-add-apply]');
  aplicar.disabled = !vista.anadiendo.size;
  aplicar.textContent = anadirTexto(vista.anadiendo);
};

const anadirLasMarcadas = (vista) => {
  const nuevas = vista.opciones.map(([clave]) => clave).filter((clave) => vista.anadiendo.has(clave));
  vista.anadiendo = new Set();
  reordenar(vista, [...vista.claves, ...nuevas]);
};

const guardar = async (vista) => {
  if (await guardarElPdf(documentoDe(vista.partes, vista.vars), vista.partes.titulo, vista.avisar)) vista.cerrar();
};

const imprimir = (vista) => {
  vista.marco.contentWindow.focus();
  vista.marco.contentWindow.print();
};

const exportar = (vista, evento) => {
  if (evento.detail > 1) return;
  if (sePuedeGuardar()) vista.guardar();
  else imprimir(vista);
};

const alPulsar = (vista, evento) => {
  const objetivo = evento.target;
  if (objetivo.closest('[data-add-btn]')) return mostrarLaLista(vista, pieza(vista, '[data-add-pick] .pick-list').hidden);
  const opcion = objetivo.closest('[data-add-opt]');
  if (opcion) return marcar(vista, opcion);
  if (objetivo.closest('[data-add-apply]')) return anadirLasMarcadas(vista);
  if (!objetivo.closest('[data-add-pick]')) mostrarLaLista(vista, false);
  const quitar = objetivo.closest('[data-drop]');
  if (quitar) return reordenar(vista, vista.claves.filter((clave) => clave !== quitar.dataset.drop));
  if (objetivo.closest('[data-print]')) exportar(vista, evento);
};

const alEmpezarAArrastrar = (vista, evento) => {
  const ficha = evento.target.closest?.('[data-key]');
  if (!ficha) return;
  vista.arrastrada = ficha.dataset.key;
  evento.dataTransfer.effectAllowed = 'move';
  evento.dataTransfer.setData('text/plain', vista.arrastrada);
  ficha.classList.add('mt-chip-drag');
};

const alAcabarDeArrastrar = (vista) => {
  vista.arrastrada = null;
  vista.fondo.querySelectorAll('.mt-chip-drag, .mt-chip-over').forEach((ficha) => ficha.classList.remove('mt-chip-drag', 'mt-chip-over'));
};

const fichaBajo = (vista, evento) => vista.arrastrada && evento.target.closest?.('[data-key]');

const alPasarPorEncima = (vista, evento) => {
  const ficha = fichaBajo(vista, evento);
  if (!ficha) return;
  evento.preventDefault();
  vista.fondo.querySelectorAll('.mt-chip-over').forEach((otra) => otra !== ficha && otra.classList.remove('mt-chip-over'));
  ficha.classList.add('mt-chip-over');
};

const delanteDe = (vista, ficha, evento) => {
  const caja = ficha.getBoundingClientRect(), resto = vista.claves.filter((clave) => clave !== vista.arrastrada);
  return evento.clientX > caja.left + caja.width / 2 ? resto[resto.indexOf(ficha.dataset.key) + 1] : ficha.dataset.key;
};

const alSoltar = (vista, evento) => {
  const ficha = fichaBajo(vista, evento);
  if (!ficha) return;
  evento.preventDefault();
  reordenar(vista, moverA(vista.claves, vista.arrastrada, delanteDe(vista, ficha, evento)));
};

const fichaDe = (vista, clave) => [...vista.fondo.querySelectorAll('[data-key]')].find((ficha) => ficha.dataset.key === clave);

const alTeclear = (vista, evento) => {
  const ficha = evento.target.closest('[data-key]');
  if (!ficha || (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight')) return;
  evento.preventDefault();
  const clave = ficha.dataset.key;
  if (reordenar(vista, correrUna(vista.claves, clave, evento.key === 'ArrowLeft' ? -1 : 1))) fichaDe(vista, clave).focus();
};

const escuchar = (vista) => {
  vista.fondo.addEventListener('click', (evento) => alPulsar(vista, evento));
  vista.fondo.addEventListener('dragstart', (evento) => alEmpezarAArrastrar(vista, evento));
  vista.fondo.addEventListener('dragend', () => alAcabarDeArrastrar(vista));
  vista.fondo.addEventListener('dragover', (evento) => alPasarPorEncima(vista, evento));
  vista.fondo.addEventListener('drop', (evento) => alSoltar(vista, evento));
  vista.fondo.addEventListener('keydown', (evento) => alTeclear(vista, evento));
};

export const prepararLaVistaPrevia = (fondo, cerrar, { opciones, elegidas, contenidoDe, logo, vars, avisar }) => {
  const vista = { fondo, cerrar, opciones, claves: [...elegidas], anadiendo: new Set(), contenidoDe, logo, vars, avisar, partes: null, marco: null, arrastrada: null };
  vista.guardar = sinRepetir(() => guardar(vista));
  escuchar(vista);
  pintar(vista);
};
