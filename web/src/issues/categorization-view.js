// El cableado de la pestaña Categorización (el dominio y el HTML,
// categorization.js): al enseñarse pide al bridge el título y los catálogos de
// Remedy, repinta los desplegables en cascada al elegir y guarda en Remedy.
// Escucha en la vista de Issues (root), que le dice qué issue cargar (load).
//
// deps: root · api (categorization, saveCategorization) · toast · onSaved(id): lo guardado
// cambia la issue en Remedy: hay que releerla entera
import { esc } from '../ui/html.js';
import { categorizationFormHtml, initialValues, choose, parseField } from './categorization.js';

export const createCategorization = ({ root, api, toast, onSaved }) => {
  let issue = null, data = null, values = null, saving = false, error = '';
  const panel = () => root.querySelector('[data-wpanel="categorization"]');
  const form = () => root.querySelector('[data-cat-form]');
  const paint = () => {
    const p = panel();
    if (p && data) p.innerHTML = categorizationFormHtml({ data, values, saving, error });
  };
  // el título escrito no se pierde al repintar
  const keepTitle = () => { const f = form(); if (f) values = { ...values, title: f.elements.title.value }; };

  // Cargar la de esta issue; si no se puede (sin Remedy), se queda lo que se ve y se dice por qué
  const load = async (i) => {
    issue = i; data = null; error = '';
    try {
      const got = await api.categorization(i.id);
      if (issue !== i) return;   // ya se abrió otra
      data = got;
      values = initialValues(i, got.title);
      paint();
    } catch (e) {
      panel()?.insertAdjacentHTML('afterbegin', `<p class="iss-act-err">${esc(e.message)}</p>`);
    }
  };

  // elegir en un desplegable (ui/picker.js lanza «input» en su campo oculto)
  root.addEventListener('input', (e) => {
    const field = e.target.closest?.('[data-cat-form] input[type=hidden]') && parseField(e.target.name);
    if (!field || !data) return;
    const { group, k } = field;
    keepTitle();
    values = { ...values, [group]: choose(data.catalog[group], values[group], k, e.target.value) };
    error = '';
    paint();
  });
  root.addEventListener('submit', async (e) => {
    if (!e.target.matches?.('[data-cat-form]') || !data) return;
    e.preventDefault();
    if (saving) return;
    keepTitle();
    saving = true; error = ''; paint();
    try {
      await api.saveCategorization(issue.id, values);
      saving = false;
      toast?.('Título y categorización guardados en Remedy.');
      await onSaved?.(issue.id);
    } catch (err) {
      saving = false; error = err.message; paint();
    }
  });

  return { load };
};
