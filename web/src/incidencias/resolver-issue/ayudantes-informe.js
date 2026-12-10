import { fadeOut, runPhases } from '../../ui/wizard.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { mostrarError } from './ayudantes-formulario.js';
import { avisoDeResuelta, preguntaDelGrupo } from './ayudantes-cierre.js';
import { fasesDeCierreHtml, fasesHtml, informeHtml, pdfHtml, resumenHtml } from './ayudantes-vista-informe.js';
import { CIERRE_MS, IMPRESION_MS, PDF_BLOQUEADO } from './constantes.js';

const piezas = (f) => ({ cap: f.querySelector('[data-gen-cap]'), gen: f.querySelector('[data-gen]'), btn: f.querySelector('[data-generate]'), loader: f.querySelector('[data-loader]'), review: f.querySelector('[data-review]'), warn: f.querySelector('[data-warn]'), title: f.querySelector('[data-gen-title]'), state: f.querySelector('[data-gen-state]'), send: f.querySelector('[data-confirm-send]') });

const cabecera = (p, titulo, estado) => {
  p.cap.hidden = !titulo;
  p.cap.classList.toggle('rv-cap-center', !estado);
  p.title.textContent = titulo;
  p.state.textContent = estado;
  p.state.hidden = !estado;
};

export const cancelarGenerado = (r, f) => {
  clearTimeout(r.generando);
  r.generando = null;
  Object.values(piezas(f)).forEach((pieza) => pieza?.classList.remove('leaving'));
};

export const mostrarGenerar = (r, f) => {
  cancelarGenerado(r, f);
  const p = piezas(f);
  p.gen.hidden = false;
  p.loader.hidden = true;
  p.review.hidden = true;
  p.warn?.setAttribute('hidden', '');
  cabecera(p, '', '');
  f.querySelector('[data-summary]').innerHTML = resumenHtml(camposDe(f));
  p.send.hidden = true;
  p.btn.hidden = false;
  p.btn.focus({ preventScroll: true });
};

const mostrarRevision = (p) => {
  p.review.hidden = false;
  p.warn?.removeAttribute('hidden');
  cabecera(p, 'Borrador del informe', 'Revísalo antes de resolver');
  p.send.hidden = false;
};

const repintarInforme = (r, f) => {
  f.querySelector('[data-review]').innerHTML = informeHtml(camposDe(f), r.imagenes, { idioma: f.elements.lang.value, id: r.abierta });
  r.informeOriginal = f.querySelector('[data-rep-text]').innerHTML;
};

export const herramientasDelInforme = (f, cambiado) => {
  f.querySelector('[data-rep-hint]').hidden = cambiado;
  f.querySelector('[data-rep-restore]').hidden = !cambiado;
};

export const restaurarInforme = (r, f) => {
  f.querySelector('[data-rep-text]').innerHTML = r.informeOriginal;
  herramientasDelInforme(f, false);
};

const seguirElTemporizador = (r) => (temporizador) => {
  r.generando = temporizador;
};

const fundir = (r, elemento) => fadeOut(elemento, seguirElTemporizador(r));

const fases = (r, f, titulo, html) => runPhases(piezas(f).loader, titulo, html, { alive: () => f.isConnected, track: seguirElTemporizador(r) });

const ensenarElInforme = (f, p) => {
  mostrarRevision(p);
  f.querySelector('.rv-steps').hidden = true;
  p.cap.classList.add('rv-cap-center', 'rv-cap-final');
  p.send.focus({ preventScroll: true });
};

export const generar = async (r, f) => {
  const p = piezas(f);
  p.btn.hidden = true;
  cabecera(p, '', '');
  await fundir(r, p.gen);
  p.loader.hidden = false;
  await fases(r, f, 'Redactando el informe', fasesHtml(r.imagenes.length > 0 || r.extras.length > 0));
  repintarInforme(r, f);
  await fundir(r, p.loader);
  ensenarElInforme(f, p);
};

const volverAlInforme = (r, f, p, error) => {
  clearTimeout(r.generando);
  p.loader.hidden = true;
  mostrarRevision(p);
  mostrarError(f, error.message);
};

// Si dependen más del mismo escalado, ya resuelto, se pregunta si seguir con el grupo: sí lleva a la siguiente; no (o
// Escape), a la mesa, como siempre
const cerrarResuelta = async (r, f, hecho) => {
  f.closest('.iss-modal').classList.add('closing');
  await new Promise((listo) => { setTimeout(listo, CIERRE_MS); });
  if (!hecho.group) {
    await r.alResolver();
    return r.avisar(avisoDeResuelta(hecho));
  }
  r.avisar(avisoDeResuelta(hecho));
  if (await r.dialogos.open(preguntaDelGrupo(hecho.group)) === true) return r.alSeguirConElGrupo(hecho.group.issues[0].id);
  return r.alResolver();
};

const hastaQueFalle = (resultado) => resultado.then((error) => error ?? new Promise(() => {}));

export const terminarDeResolver = async (r, f, trabajo) => {
  let hecho = null;
  const resultado = trabajo.then((respuesta) => {
    hecho = respuesta;
    return null;
  }, (error) => error);
  const p = piezas(f);
  p.send.hidden = true;
  await Promise.all([fundir(r, p.review), fundir(r, p.cap), p.warn && fundir(r, p.warn)]);
  p.cap.classList.remove('rv-cap-center', 'rv-cap-final');
  p.loader.hidden = false;
  const error = await Promise.race([hastaQueFalle(resultado), fases(r, f, 'Resolviendo la incidencia', fasesDeCierreHtml()).then(() => resultado)]);
  if (!f.isConnected) return;
  if (error) return volverAlInforme(r, f, p, error);
  await cerrarResuelta(r, f, hecho);
};

export const descargarPdf = (r, f) => {
  const ventana = window.open('', '_blank');
  if (!ventana) return r.avisar(PDF_BLOQUEADO);
  ventana.document.documentElement.innerHTML = pdfHtml(`Informe ${r.abierta}`, f.querySelector('[data-rpanel]').innerHTML);
  ventana.focus();
  setTimeout(() => ventana.print(), IMPRESION_MS);
};
