import { ATRIBUTOS_CAMPO } from './constantes.js';

export const crearMarco = (largo) => {
  const el = document.createElement('div');
  el.className = 'lock-pin';
  const campo = document.createElement('input');
  for (const [nombre, valor] of ATRIBUTOS_CAMPO) campo.setAttribute(nombre, valor);
  campo.setAttribute('maxlength', largo);
  campo.setAttribute('aria-label', 'PIN');
  el.append(campo);
  for (let i = 0; i < largo; i += 1) el.append(Object.assign(document.createElement('span'), { className: 'cell' }));
  return el;
};

export const pintarCasillas = ({ el, campo, ocupada }) => {
  const escritos = campo.value.length;
  el.querySelectorAll('.cell').forEach((celda, i) => {
    celda.classList.toggle('filled', i < escritos);
    celda.classList.toggle('active', i === escritos && !ocupada);
  });
  el.classList.toggle('off', campo.disabled && !el.classList.contains('ok'));
};
