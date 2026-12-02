import fs from 'node:fs';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarPaletaDeSkills } from '../paleta-de-skills.js';
import { INDEX, SKILLS } from './constantes.js';

const fragmento = () => fs.readFileSync(INDEX, 'utf8').match(/<div class="palette-overlay"[\s\S]*?<\/footer>\s*<\/div>\s*<\/div>/)[0];

export const montar = (t, { chat = { hay: true }, llega = true, skills = SKILLS } = {}) => {
  conDom(t, fragmento());
  const mandadas = [];
  const paleta = montarPaletaDeSkills({ hayChat: () => chat.hay, mandar: (texto) => { mandadas.push(texto); return llega; } });
  paleta.ponerSkills(skills);
  return { paleta, mandadas };
};

export const pieza = (nombre) => document.querySelector(conMarca(nombre));

export const abierta = () => !pieza('paleta').hidden;

const filas = () => [...document.querySelectorAll('[data-aplica]')];

export const enLista = () => filas().map((fila) => fila.dataset.aplica);

export const elegida = () => filas().filter((fila) => fila.classList.contains('selected')).map((fila) => fila.dataset.aplica);

export const fila = (id) => document.querySelector(`[data-aplica="${id}"]`);

const textoDe = (elemento, nombre) => elemento.querySelector(conMarca(nombre))?.textContent;

export const textos = () => filas().map((elemento) => ['nombre-en-la-paleta', 'categoria-en-la-paleta', 'descripcion-en-la-paleta'].map((nombre) => textoDe(elemento, nombre)));

export const aviso = () => pieza('aviso-de-la-paleta')?.textContent;

export const atajo = (teclas) => {
  const evento = new window.KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...teclas });
  document.body.dispatchEvent(evento);
  return evento;
};
