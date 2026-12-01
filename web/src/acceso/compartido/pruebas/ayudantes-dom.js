import { Window } from 'happy-dom';

export const conDom = (t, html = '<div class="app"></div>') => {
  const ventana = new Window({ url: 'http://localhost/' });
  ventana.document.body.innerHTML = html;
  const antes = { document: globalThis.document, window: globalThis.window };
  globalThis.document = ventana.document;
  globalThis.window = ventana;
  t.after(async () => {
    globalThis.document = antes.document;
    globalThis.window = antes.window;
    await ventana.happyDOM.close();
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
