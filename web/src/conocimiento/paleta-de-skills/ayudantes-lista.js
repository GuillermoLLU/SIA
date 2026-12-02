import { esc } from '../../ui/html.js';
import { aplicar } from './ayudantes-aplicar.js';
import { avisoDeLaLista, dentro, filtrar } from './ayudantes-reglas.js';

const aviso = (texto) => {
  const fila = document.createElement('li');
  fila.className = 'palette-empty';
  fila.dataset.marca = 'aviso-de-la-paleta';
  fila.textContent = texto;
  return fila;
};

const alPasar = (e, indice) => {
  if (e.indice === indice) return;
  e.indice = indice;
  pintar(e);
};

const fila = (e, skill, indice) => {
  const elemento = document.createElement('li');
  elemento.classList.toggle('selected', indice === e.indice);
  elemento.dataset.aplica = skill.id;
  elemento.innerHTML = `
        <span class="palette-row">
          <span class="skill-name" data-marca="nombre-en-la-paleta">${esc(skill.label)}</span>
          ${skill.category ? `<span class="skill-cat" data-marca="categoria-en-la-paleta">${esc(skill.category)}</span>` : ''}
        </span>
        <span class="skill-desc" data-marca="descripcion-en-la-paleta">${esc(skill.description)}</span>`;
  elemento.addEventListener('click', () => aplicar(e, skill));
  elemento.addEventListener('mousemove', () => alPasar(e, indice));
  return elemento;
};

export const pintar = (e) => {
  e.casan = filtrar(e.skills, e.busqueda.value);
  e.indice = dentro(e.indice, e.casan.length);
  const texto = avisoDeLaLista({ hayChat: e.hayChat(), skills: e.skills, casan: e.casan, texto: e.busqueda.value });
  const filas = texto ? [aviso(texto)] : e.casan.map((skill, indice) => fila(e, skill, indice));
  e.lista.replaceChildren(...filas);
  e.lista.children[e.indice]?.scrollIntoView({ block: 'nearest' });
};

export const mover = (e, pasos) => {
  e.indice += pasos;
  pintar(e);
};
