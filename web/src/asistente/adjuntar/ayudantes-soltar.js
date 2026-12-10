import { subirTodos } from './ayudantes-subida.js';
import { SIN_CHAT, ZONA } from './constantes.js';

const conFicheros = ({ dataTransfer }) => dataTransfer.types.includes('Files');

export const ponerZona = (panel) => {
  const zona = document.createElement('div');
  zona.className = 'drop-zone';
  zona.dataset.marca = 'soltar-para-adjuntar';
  zona.hidden = true;
  zona.innerHTML = ZONA;
  panel.append(zona);
  return zona;
};

const mostrar = (s, dentro) => {
  s.dentro = dentro;
  s.zona.hidden = !dentro;
};

export const alEntrar = (s, evento) => {
  if (!conFicheros(evento) || !s.destino()) return;
  evento.preventDefault();
  mostrar(s, s.dentro + 1);
};

export const alPasar = (evento) => {
  if (conFicheros(evento)) evento.preventDefault();
};

export const alSalir = (s) => {
  if (s.dentro) mostrar(s, s.dentro - 1);
};

const subirSoltados = (s, ficheros) => {
  const chat = s.destino();
  if (chat) subirTodos(s, chat, ficheros);
  else s.dialogos.alert(...SIN_CHAT);
};

export const alSoltar = (s, evento) => {
  mostrar(s, 0);
  const { files } = evento.dataTransfer;
  if (!files.length) return;
  evento.preventDefault();
  subirSoltados(s, files);
};
