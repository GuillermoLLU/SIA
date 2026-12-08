// La pestaña Categorización (dominio y su HTML, sin E/S; el cableado,
// categorization-view.js): el título que el técnico añade al resumen de Remedy
// y la categorización de producto y operacional, elegidas del catálogo de
// Remedy en cascada. La misma regla que el bridge (server/issues/categorization.js),
// que vuelve a comprobarlo todo al guardar: cada nivel ofrece lo que cuadra con
// los anteriores, y es obligatorio cubrir todo nivel que tenga opciones.
import { esc } from '../ui/html.js';
import { pickerHtml } from '../ui/picker.js';
import { infoTip } from './parts.js';
import { LEVEL_HINTS, operationalGroups, operationalMeaning } from './categorization-meanings.js';

export const GROUPS = [
  { key: 'product', title: 'Categorización de producto', labels: ['Nivel 1', 'Nivel 2', 'Nivel 3', 'Nombre de producto'] },
  { key: 'operational', title: 'Categorización operacional', labels: ['Categoría'] },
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
// lo que falta de todo, con su nombre («Producto · Nivel 2», «Categoría operacional»)
export const missingLabels = (catalog, values) => GROUPS.flatMap((g) =>
  missingLevels(catalog[g.key], values[g.key]).map((k) => (g.key === 'product' ? `Producto · ${g.labels[k]}` : 'Categoría operacional')));

// El tipo del ticket en Remedy (Service Type), dicho en español; decide qué categorías
// operacionales tiene (las de petición, solo una petición de servicio: lo filtra el bridge)
const SERVICE_TYPES = {
  'User Service Restoration': 'Incidencia · restauración del servicio de usuario',
  'User Service Request': 'Petición de servicio de usuario',
  'Infrastructure Restoration': 'Incidencia · restauración de infraestructura',
  'Infrastructure Event': 'Evento de infraestructura',
};
export const serviceTypeLabel = (type) => SERVICE_TYPES[type] || type || 'Sin tipo en Remedy';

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

// Lo que tiene la issue ahora → { title, product: [4], operational: [1] } (la operacional, una sola)
export const initialValues = (issue, title) => {
  const c = issue.categorization || {};
  return { title, product: [...(c.product || ['', '', '']), c.productName || ''], operational: [c.operational || ''] };
};

// El nombre del campo de cada nivel: «cat:product:2» (la vista lo lee al elegir)
export const fieldName = (group, k) => `cat:${group}:${k}`;
export const parseField = (name) => {
  const m = String(name).match(/^cat:(product|operational):(\d)$/);
  return m ? { group: m[1], k: Number(m[2]) } : null;
};

// El desplegable de un nivel (ui/picker.js): las operacionales, por tipo y con su criterio en el
// tooltip; lo que tiene y no está entre las opciones (no está en el catálogo o no es de su tipo
// de ticket), aparte y marcado, para verlo
const levelPicker = (group, k, rows, chosen, disabled) => {
  const options = levelOptions(rows, chosen, k);
  const value = chosen[k];
  const stray = value && !options.includes(value) ? [{ label: 'No disponible para este ticket', options: [{ value, label: value }] }] : [];
  const groups = [...stray, ...(group === 'operational' ? operationalGroups(options) : [{ options: options.map((o) => ({ value: o, label: o })) }])];
  const none = !options.length && !stray.length;
  return pickerHtml({ id: `iss-${fieldName(group, k).replace(/:/g, '-')}`, name: fieldName(group, k), value, groups,
    placeholder: none ? 'Sin opciones en el catálogo' : 'Elige…', disabled: disabled || none });
};
// lo que significa la operacional elegida, debajo de su campo
const chosenHint = (group, value) => {
  const hint = group === 'operational' && value ? operationalMeaning(value)?.hint : '';
  return hint ? `<small class="iss-cat-hint">${esc(hint)}</small>` : '';
};

// BUG DEL SISTEMA no se elige a mano (server/issues/categorization.js): la pone SIA al escalar a un N3 o al unirla a su
// escalado. Ya puesta (data.bug), la operacional queda bloqueada; sin su ticket, se pide cambiarla.
const BUG = 'BUG DEL SISTEMA';
const bugHint = (data, value) => (data.bug ? 'La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano.'
  : value === BUG ? 'Un bug del sistema necesita estar escalado a un N3 (etiqueta ITD y su ticket en el número de proveedor): lo pone SIA al escalar. Elige otra.' : '');

// data: lo del bridge ({ base, titleMax, editable, bug, catalog }); values: lo elegido; error: el último rechazo
export const categorizationFormHtml = ({ data, values, saving = false, error = '' }) => {
  const off = !data.editable || saving;
  const missing = missingLabels(data.catalog, values);
  return `<form class="iss-cat" data-cat-form novalidate>
    <p class="iss-cat-type"><span class="iss-low">Tipo de ticket</span> ${esc(serviceTypeLabel(data.serviceType))}</p>
    <label class="iss-field"><span>Título</span>
      <div class="iss-cat-title"><span>${esc(data.base)} - </span><input name="title" type="text" maxlength="${data.titleMax}" value="${esc(values.title)}" placeholder="Lo que pasa, en pocas palabras" autocomplete="off"${off ? ' disabled' : ''} /></div>
      <small>Se añade al resumen de Remedy. Como mucho ${data.titleMax} caracteres.</small>
    </label>
    ${GROUPS.map((g) => `<fieldset class="iss-cat-group"><legend class="iss-sub">${g.title}</legend>
      ${g.labels.map((label, k) => `<div class="iss-field"><span>${label} ${infoTip(LEVEL_HINTS[g.key][k])}</span>${levelPicker(g.key, k, data.catalog[g.key], values[g.key], off || (g.key === 'operational' && !!data.bug))}${chosenHint(g.key, values[g.key][k])}${g.key === 'operational' && bugHint(data, values[g.key][k]) ? `<small class="iss-cat-hint">${esc(bugHint(data, values[g.key][k]))}</small>` : ''}</div>`).join('')}
    </fieldset>`).join('')}
    ${missing.length ? `<p class="iss-cat-missing">Falta por cubrir: ${esc(missing.join(', '))}.</p>` : ''}
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    ${data.editable ? `<footer><button class="lab-btn primary" type="submit"${saving || missing.length ? ' disabled' : ''}>${saving ? 'Guardando…' : 'Guardar en Remedy'}</button></footer>`
    : '<p class="iss-low">Solo se edita en una incidencia de tu mesa.</p>'}
  </form>`;
};
