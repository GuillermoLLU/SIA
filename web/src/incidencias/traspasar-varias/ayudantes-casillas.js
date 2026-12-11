import { conoceElOrigen, origenDe } from '../compartido/ayudantes-origen.js';

export const marcadas = (v) => [...v.querySelectorAll('[data-tv-issue]:checked')].map((casilla) => casilla.dataset.tvIssue);

export const contar = (v) => {
  const cuantas = marcadas(v).length;
  v.querySelector('[data-tv-count]').textContent = String(cuantas);
  v.querySelector('[data-marca="traspasar-varias"]').disabled = cuantas === 0;
  v.querySelector('[data-tv-all]').checked = cuantas > 0 && cuantas === v.querySelectorAll('[data-tv-issue]:not(:disabled)').length;
};

const ajustarFila = (casilla, issue, persona) => {
  const vale = !persona || conoceElOrigen(persona.groups, issue);
  casilla.disabled = !vale;
  if (!vale) casilla.checked = false;
  const fila = casilla.closest('.tv-row');
  fila.classList.toggle('tv-off', !vale);
  fila.title = vale ? '' : `${persona.name} no tiene el conocimiento de ${origenDe(issue)}`;
};

export const limitar = (v, issues, persona) => {
  v.querySelectorAll('[data-tv-issue]').forEach((casilla) => ajustarFila(casilla, issues.find((i) => i.id === casilla.dataset.tvIssue), persona));
  contar(v);
};

export const marcarTodas = (v, marcar) => {
  v.querySelectorAll('[data-tv-issue]:not(:disabled)').forEach((casilla) => { casilla.checked = marcar; });
  contar(v);
};
