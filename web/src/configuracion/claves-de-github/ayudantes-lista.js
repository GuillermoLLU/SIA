import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { esc } from '../../ui/html.js';
import { tapar } from './ayudantes.js';
import { SIN_CLAVES } from './constantes.js';

const filaDe = (clave, activa, { alAlternar, alQuitar }) => {
  const fila = document.createElement('li');
  if (activa) fila.className = 'active';
  fila.innerHTML = `<button class="pick" data-marca="elegir-clave" title="${activa ? 'Desactivar' : 'Activar'}" aria-pressed="${activa}">`
    + `<span class="dot"></span><span class="name">${esc(clave.name)}</span></button>`
    + `<span class="tok gh-tok">${esc(tapar(clave.token))}</span>`
    + '<button class="rm" data-marca="quitar-clave" title="Quitar">×</button>';
  fila.querySelector('[data-marca="elegir-clave"]').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) alAlternar(clave.id); });
  fila.querySelector('[data-marca="quitar-clave"]').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) alQuitar(clave.id); });
  return fila;
};

export const pintarLasClaves = (lista, claves, acciones) => {
  lista.innerHTML = claves.keys.length ? '' : SIN_CLAVES;
  for (const clave of claves.keys) lista.appendChild(filaDe(clave, clave.id === claves.activeId, acciones));
};
