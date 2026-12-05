import { abrirEdicion, abrirNotas, abrirNuevo, pintarImagen } from './ayudantes-editor.js';

export const alPulsarEnLaLista = (e, evento) => {
  const boton = evento.target.closest('[data-act]');
  if (!boton) return;
  const enlace = e.enlaces[Number(boton.dataset.i)];
  const acciones = {
    go: () => window.open(enlace.url, '_blank', 'noopener'),
    notes: () => abrirNotas(e, enlace),
    edit: () => abrirEdicion(e, enlace),
    add: () => abrirNuevo(e),
  };
  acciones[boton.dataset.act]();
};

export const alPulsarEnLasNotas = (e, evento) => {
  if (evento.target === e.ventanaDeNotas) e.ventanaDeNotas.hidden = true;
};

export const cerrarNotas = (e) => {
  e.ventanaDeNotas.hidden = true;
};

export const quitarImagen = (e) => {
  e.imagen = null;
  e.fichero.value = '';
  pintarImagen(e);
};
