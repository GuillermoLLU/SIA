import { anadirFicheros, zonaDeSoltar } from './ayudantes-ficheros.js';
import { FORMULARIO } from './constantes.js';

export const alPulsarEnElFormulario = (acciones, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || evento.detail > 1) return;
  const [selector, accion] = acciones.find(([cual]) => evento.target.closest(cual)) ?? [];
  if (accion) accion(f, evento.target.closest(selector), evento);
};

export const alSoltarUnaCoincidencia = (evento) => {
  const tarjeta = !evento.target.matches('[name="linked"]') && evento.target.closest(`${FORMULARIO} .iss-esc-open .iss-esc-card`);
  const radio = tarjeta && tarjeta.querySelector('[name="linked"]');
  if (!radio?.checked || evento.detail > 1 || evento.defaultPrevented) return;
  evento.preventDefault();
  radio.checked = false;
  radio.dispatchEvent(new Event('input', { bubbles: true }));
};

export const alPegar = (e, evento) => {
  const f = evento.target.closest(FORMULARIO);
  const imagenes = [...evento.clipboardData.files].filter((fichero) => fichero.type.startsWith('image/'));
  if (!f || !imagenes.length || !evento.target.closest('[data-ed="reason"]')) return;
  evento.preventDefault();
  anadirFicheros(e, f, imagenes);
};

export const alElegirFicheros = (e, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || !evento.target.matches('[data-esc-files]') || !evento.target.files.length) return;
  anadirFicheros(e, f, [...evento.target.files]);
  evento.target.value = '';
};

export const alPasarFicheros = (evento) => {
  const zona = zonaDeSoltar(evento);
  if (!zona) return;
  evento.preventDefault();
  evento.stopPropagation();
  evento.dataTransfer.dropEffect = 'copy';
  zona.classList.add('over');
};

export const alSalirConFicheros = (evento) => {
  const zona = zonaDeSoltar(evento);
  if (zona && !zona.contains(evento.relatedTarget)) zona.classList.remove('over');
};

export const alSoltarFicheros = (e, evento) => {
  const zona = zonaDeSoltar(evento);
  if (!zona) return;
  evento.preventDefault();
  evento.stopPropagation();
  zona.classList.remove('over');
  anadirFicheros(e, zona, [...evento.dataTransfer.files]);
};
