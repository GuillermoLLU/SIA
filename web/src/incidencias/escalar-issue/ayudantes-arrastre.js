import { ponerFicha, rangoEn } from './ayudantes-editor.js';
import { hayFicheros } from './ayudantes-ficheros.js';
import { etiquetaDeImagen } from './ayudantes-textos.js';
import { DATO_DE_FICHA, FORMULARIO, GIF_VACIO } from './constantes.js';

export const prepararArrastre = (e) => {
  e.cursor = document.createElement('i');
  e.cursor.className = 'rv-caret';
  e.cursor.dataset.marca = 'linea-de-arrastre';
  e.cursor.hidden = true;
  document.body.append(e.cursor);
  e.fantasma = new Image();
  e.fantasma.src = GIF_VACIO;
};

const cajaDelCursor = (editor, rango) => {
  const caja = rango?.getBoundingClientRect();
  if (caja && (caja.height || caja.width)) return caja;
  const delEditor = editor.getBoundingClientRect();
  return { left: delEditor.left + 10, top: delEditor.top + 8, height: 20 };
};

const mostrarCursor = (e, editor, rango) => {
  const caja = cajaDelCursor(editor, rango);
  Object.assign(e.cursor.style, { left: `${caja.left}px`, top: `${caja.top}px`, height: `${caja.height || 20}px` });
  e.cursor.hidden = false;
};

const esconderCursor = (e) => {
  e.cursor.hidden = true;
};

const editorBajo = (evento) => evento.target.closest(`${FORMULARIO} .rv-ed`);

export const alEmpezarAArrastrar = (e, evento) => {
  const ficha = evento.target.closest?.(`${FORMULARIO} .rv-chip`);
  const origen = ficha ?? evento.target.closest?.(`${FORMULARIO} [data-img]`);
  if (!origen) return;
  e.ficha = ficha;
  origen.classList.add('dragging');
  evento.dataTransfer.setDragImage(e.fantasma, 0, 0);
  evento.dataTransfer.setData('text/plain', etiquetaDeImagen(origen.dataset.n ?? origen.dataset.img));
  evento.dataTransfer.effectAllowed = ficha ? 'move' : 'copy';
};

export const alAcabarDeArrastrar = (e, evento) => {
  evento.target.closest?.('.rv-chip, [data-img]')?.classList.remove('dragging');
  e.ficha = null;
  esconderCursor(e);
};

export const alPasarUnaFicha = (e, evento) => {
  const editor = editorBajo(evento);
  if (!editor || hayFicheros(evento)) return esconderCursor(e);
  evento.preventDefault();
  evento.dataTransfer.dropEffect = e.ficha ? 'move' : 'copy';
  mostrarCursor(e, editor, rangoEn(document, evento.clientX, evento.clientY));
};

export const alSalirConUnaFicha = (e, evento) => {
  const editor = editorBajo(evento);
  if (editor && !editor.contains(evento.relatedTarget)) esconderCursor(e);
};

const moverLaFicha = (e, rango) => {
  if (rango && e.ficha.contains(rango.startContainer)) return false;
  e.ficha.remove();
  return true;
};

export const alSoltarUnaFicha = (e, evento) => {
  esconderCursor(e);
  const editor = editorBajo(evento);
  const dato = !hayFicheros(evento) && editor && evento.dataTransfer.getData('text/plain').match(DATO_DE_FICHA);
  if (!dato) return;
  evento.preventDefault();
  const rango = rangoEn(document, evento.clientX, evento.clientY);
  const sigue = !e.ficha?.isConnected || moverLaFicha(e, rango);
  if (sigue) ponerFicha(editor, Number(dato[1]), rango);
  else e.ficha.classList.remove('dragging');
  e.ficha = null;
};
