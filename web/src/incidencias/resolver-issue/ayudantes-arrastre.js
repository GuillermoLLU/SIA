import { ponerFicha, rangoEn } from './ayudantes-editor.js';
import { hayFicheros } from './ayudantes-imagenes.js';
import { etiquetaDeImagen } from './ayudantes-reglas.js';
import { DATO_DE_FICHA, FORMULARIO, GIF_VACIO } from './constantes.js';

export const prepararArrastre = (r) => {
  r.cursor = document.createElement('i');
  r.cursor.className = 'rv-caret';
  r.cursor.hidden = true;
  document.body.append(r.cursor);
  r.fantasma = new Image();
  r.fantasma.src = GIF_VACIO;
};

const cajaDelCursor = (editor, rango) => {
  const caja = rango?.getBoundingClientRect();
  if (caja && (caja.height || caja.width)) return caja;
  const delEditor = editor.getBoundingClientRect();
  return { left: delEditor.left + 10, top: delEditor.top + 8, height: 20 };
};

const mostrarCursor = (r, editor, rango) => {
  const caja = cajaDelCursor(editor, rango);
  Object.assign(r.cursor.style, { left: `${caja.left}px`, top: `${caja.top}px`, height: `${caja.height || 20}px` });
  r.cursor.hidden = false;
};

const esconderCursor = (r) => {
  r.cursor.hidden = true;
};

const editorBajo = (evento) => evento.target.closest(`${FORMULARIO} .rv-ed`);

export const alEmpezarAArrastrar = (r, evento) => {
  const ficha = evento.target.closest?.(`${FORMULARIO} .rv-chip`);
  const origen = ficha ?? evento.target.closest?.(`${FORMULARIO} [data-img]`);
  if (!origen) return;
  r.ficha = ficha;
  origen.classList.add('dragging');
  evento.dataTransfer.setDragImage(r.fantasma, 0, 0);
  evento.dataTransfer.setData('text/plain', etiquetaDeImagen(origen.dataset.n ?? origen.dataset.img));
  evento.dataTransfer.effectAllowed = ficha ? 'move' : 'copy';
};

export const alAcabarDeArrastrar = (r, evento) => {
  evento.target.closest?.('.rv-chip, [data-img]')?.classList.remove('dragging');
  r.ficha = null;
  esconderCursor(r);
};

export const alPasarUnaFicha = (r, evento) => {
  const editor = editorBajo(evento);
  if (!editor || hayFicheros(evento)) return esconderCursor(r);
  evento.preventDefault();
  evento.dataTransfer.dropEffect = r.ficha ? 'move' : 'copy';
  mostrarCursor(r, editor, rangoEn(document, evento.clientX, evento.clientY));
};

export const alSalirConUnaFicha = (r, evento) => {
  const editor = editorBajo(evento);
  if (editor && !editor.contains(evento.relatedTarget)) esconderCursor(r);
};

const moverLaFicha = (r, rango) => {
  if (rango && r.ficha.contains(rango.startContainer)) return false;
  r.ficha.remove();
  return true;
};

export const alSoltarUnaFicha = (r, evento) => {
  esconderCursor(r);
  const editor = editorBajo(evento);
  const dato = !hayFicheros(evento) && editor && evento.dataTransfer.getData('text/plain').match(DATO_DE_FICHA);
  if (!dato) return;
  evento.preventDefault();
  const rango = rangoEn(document, evento.clientX, evento.clientY);
  const sigue = !r.ficha?.isConnected || moverLaFicha(r, rango);
  if (sigue) ponerFicha(editor, Number(dato[1]), rango);
  else r.ficha.classList.remove('dragging');
  r.ficha = null;
};
