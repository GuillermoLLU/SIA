import { Window } from 'happy-dom';

export const conDom = (t, html = '<div class="app"></div>', { movimiento = 'no-preference' } = {}) => {
  const ventana = new Window({ url: 'http://localhost/', settings: { device: { prefersReducedMotion: movimiento } } });
  ventana.document.body.innerHTML = html;
  const antes = { document: globalThis.document, window: globalThis.window, matchMedia: globalThis.matchMedia, requestAnimationFrame: globalThis.requestAnimationFrame, Event: globalThis.Event };
  globalThis.document = ventana.document;
  globalThis.window = ventana;
  globalThis.matchMedia = (consulta) => ventana.matchMedia(consulta);
  globalThis.requestAnimationFrame = (llamada) => ventana.requestAnimationFrame(llamada);
  globalThis.Event = ventana.Event;
  const errores = [];
  ventana.addEventListener('error', (evento) => errores.push(evento.error));
  t.after(async () => {
    Object.assign(globalThis, antes);
    await ventana.happyDOM.close();
    if (errores.length) throw errores[0];
  });
  return ventana;
};

export const escribir = (campo, valor) => {
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input'));
};

export const tecla = (objetivo, key) => {
  const evento = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  objetivo.dispatchEvent(evento);
  return evento;
};

export const pulsar = (objetivo, tipo = 'mousedown') => {
  const evento = new window.MouseEvent(tipo, { bubbles: true, cancelable: true });
  objetivo.dispatchEvent(evento);
  return evento;
};

export const vaciarColas = () => new Promise((listo) => setImmediate(listo));

export const asentar = async () => {
  for (let vuelta = 0; vuelta < 20; vuelta += 1) await vaciarColas();
};

export const conAlmacen = (t) => {
  const antes = globalThis.localStorage;
  globalThis.localStorage = window.localStorage;
  t.after(() => { globalThis.localStorage = antes; });
};
