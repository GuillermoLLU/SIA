import { etiquetaDeImagen, sinImagen } from './ayudantes-reglas.js';
import { aHtml, fichaHtml } from './ayudantes-vista-imagenes.js';

const trozoDe = (previo, hijo) => {
  if (hijo.nodeType === 3) return hijo.nodeValue.replace(/\u200B/g, '');
  if (hijo.nodeType !== 1) return '';
  if (hijo.classList.contains('rv-chip')) return etiquetaDeImagen(hijo.dataset.n);
  if (hijo.tagName === 'BR') return '\n';
  return `${previo && !previo.endsWith('\n') ? '\n' : ''}${aTexto(hijo)}`;
};

export const aTexto = (nodo) => [...nodo.childNodes].reduce((texto, hijo) => texto + trozoDe(texto, hijo), '');

const campoDe = (editor) => editor.parentElement.querySelector(`input[name="${editor.dataset.ed}"]`);

export const volcarEditor = (editor) => {
  campoDe(editor).value = aTexto(editor);
};

export const ponerTexto = (editor, texto) => {
  editor.innerHTML = aHtml(texto);
  volcarEditor(editor);
};

const rangoDelCursor = (editor) => {
  const seleccion = editor.ownerDocument.getSelection();
  return seleccion.rangeCount && editor.contains(seleccion.getRangeAt(0).startContainer) ? seleccion.getRangeAt(0) : null;
};

const alFinal = (editor) => {
  const rango = editor.ownerDocument.createRange();
  rango.selectNodeContents(editor);
  rango.collapse(false);
  return rango;
};

const alrededorDe = (rango) => {
  const nodo = rango.startContainer;
  return nodo.nodeType === 3 ? [nodo.nodeValue.slice(0, rango.startOffset), nodo.nodeValue.slice(rango.startOffset)] : ['', ''];
};

const trozoConFicha = (doc, n, [antes, despues]) => {
  const trozo = doc.createDocumentFragment();
  if (antes && !/\s$/.test(antes)) trozo.append(' ');
  const plantilla = doc.createElement('template');
  plantilla.innerHTML = fichaHtml(n);
  trozo.append(plantilla.content.firstChild, doc.createTextNode(despues && !/^\s/.test(despues) ? ' ' : '\u200B'));
  return trozo;
};

const cursorTras = (doc, nodo) => {
  const rango = doc.createRange();
  rango.setStart(nodo, 1);
  rango.collapse(true);
  doc.getSelection().removeAllRanges();
  doc.getSelection().addRange(rango);
};

export const ponerFicha = (editor, n, rango = null) => {
  const doc = editor.ownerDocument;
  const donde = rango ?? rangoDelCursor(editor) ?? alFinal(editor);
  donde.deleteContents();
  const trozo = trozoConFicha(doc, n, alrededorDe(donde));
  const apoyo = trozo.lastChild;
  donde.insertNode(trozo);
  cursorTras(doc, apoyo);
  volcarEditor(editor);
  editor.dispatchEvent(new Event('input', { bubbles: true }));
};

export const quitarFichas = (editor, n) => {
  editor.querySelectorAll(`.rv-chip[data-n="${n}"]`).forEach((ficha) => ficha.remove());
  ponerTexto(editor, sinImagen(aTexto(editor), n));
};

const rangoDeLaPosicion = (doc, posicion) => {
  const rango = doc.createRange();
  rango.setStart(posicion.offsetNode, posicion.offset);
  rango.collapse(true);
  return rango;
};

export const rangoEn = (doc, x, y) => {
  if (!doc.caretPositionFromPoint) return doc.caretRangeFromPoint?.(x, y) ?? null;
  const posicion = doc.caretPositionFromPoint(x, y);
  return posicion ? rangoDeLaPosicion(doc, posicion) : null;
};
