// La pestaña Categorización (dominio y su HTML, sin E/S; el cableado,
// categorization-view.js): el título que el técnico añade al resumen de Remedy
// y la categorización de producto y operacional, elegidas del catálogo de
// Remedy en cascada. La misma regla que el bridge (server/issues/categorization.js),
// que vuelve a comprobarlo todo al guardar: cada nivel ofrece lo que cuadra con
// los anteriores, y es obligatorio cubrir todo nivel que tenga opciones.
import { esc } from '../ui/html.js';

export const GROUPS = [
  { key: 'product', title: 'Categorización de producto', labels: ['Nivel 1', 'Nivel 2', 'Nivel 3', 'Nombre de producto'] },
  { key: 'operational', title: 'Categorización operacional', labels: ['Nivel 1', 'Nivel 2', 'Nivel 3'] },
];

// Las opciones del nivel k con lo elegido en los anteriores, sin repetir ni vacías, por orden
export const levelOptions = (rows, chosen, k) => [...new Set(rows
  .filter((r) => chosen.slice(0, k).every((v, i) => r[i] === v))
  .map((r) => r[k])
  .filter(Boolean))].sort((a, b) => a.localeCompare(b));

// Lo que falta: desde el primer nivel que falla, también los de debajo que hará falta cubrir → [k]
export const missingLevels = (rows, chosen) => {
  let matched = rows, ok = true;
  return chosen.flatMap((value, k) => {
    const options = [...new Set(matched.map((r) => r[k]).filter(Boolean))];
    if (!ok) return options.length ? [k] : [];
    if (options.length ? !options.includes(value) : value !== '') { ok = false; return [k]; }
    matched = matched.filter((r) => r[k] === value);
    return [];
  });
};
// lo que falta de todo, con su nombre («Producto · Nivel 2»)
export const missingLabels = (catalog, values) => GROUPS.flatMap((g) =>
  missingLevels(catalog[g.key], values[g.key]).map((k) => `${g.key === 'product' ? 'Producto' : 'Operacional'} · ${g.labels[k]}`));

// Elegir value en el nivel k: los de debajo se vacían y, el que solo tiene una opción, se elige solo
export const choose = (rows, chosen, k, value) => {
  const next = chosen.map((v, i) => (i < k ? v : i === k ? value : ''));
  for (let i = k + 1; i < next.length; i++) {
    const options = levelOptions(rows, next, i);
    if (options.length !== 1) break;
    next[i] = options[0];
  }
  return next;
};

// Lo que tiene la issue ahora → { title, product: [4], operational: [3] }
export const initialValues = (issue, title) => {
  const c = issue.categorization || {};
  return { title, product: [...(c.product || ['', '', '']), c.productName || ''], operational: [...(c.operational || ['', '', ''])] };
};

const select = (group, k, rows, chosen, disabled) => {
  const options = levelOptions(rows, chosen, k);
  const value = chosen[k];
  const stray = value && !options.includes(value) ? [value] : [];   // lo que tiene y no está en el catálogo, para verlo
  const none = !options.length && !stray.length;
  return `<select data-cat-group="${group}" data-cat-level="${k}"${disabled || none ? ' disabled' : ''}>
    <option value="">${none ? 'Sin opciones en el catálogo' : 'Elige…'}</option>
    ${[...stray, ...options].map((o) => `<option value="${esc(o)}"${o === value ? ' selected' : ''}>${esc(o)}${stray.includes(o) ? ' (no está en el catálogo)' : ''}</option>`).join('')}
  </select>`;
};

// data: lo del bridge ({ base, titleMax, editable, catalog }); values: lo elegido; error: el último rechazo
export const categorizationFormHtml = ({ data, values, saving = false, error = '' }) => {
  const off = !data.editable || saving;
  const missing = missingLabels(data.catalog, values);
  return `<form class="iss-cat" data-cat-form novalidate>
    <label class="iss-field"><span>Título</span>
      <div class="iss-cat-title"><span>${esc(data.base)} - </span><input name="title" type="text" maxlength="${data.titleMax}" value="${esc(values.title)}" placeholder="Lo que pasa, en pocas palabras" autocomplete="off"${off ? ' disabled' : ''} /></div>
      <small>Se añade al resumen de Remedy. Como mucho ${data.titleMax} caracteres.</small>
    </label>
    ${GROUPS.map((g) => `<fieldset class="iss-cat-group"><legend class="iss-sub">${g.title}</legend>
      ${g.labels.map((label, k) => `<label class="iss-field"><span>${label}</span>${select(g.key, k, data.catalog[g.key], values[g.key], off)}</label>`).join('')}
    </fieldset>`).join('')}
    ${missing.length ? `<p class="iss-cat-missing">Falta por cubrir: ${esc(missing.join(', '))}.</p>` : ''}
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    ${data.editable ? `<footer><button class="lab-btn primary" type="submit"${saving || missing.length ? ' disabled' : ''}>${saving ? 'Guardando…' : 'Guardar en Remedy'}</button></footer>`
    : '<p class="iss-low">Solo se edita en una incidencia de tu mesa.</p>'}
  </form>`;
};
