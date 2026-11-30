import { esc } from '../ui/html.js';

const plain = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const filterCategories = (categories, query) => {
  const q = plain(query);
  return categories.filter((c) => plain(c.label).includes(q)).map((c) => c.id);
};

export const categoryLabel = (categories, id) => categories.find((c) => c.id === id)?.label ?? '';

export const typing = (categories, query) => {
  const visible = filterCategories(categories, query);
  return { category: '', visible, none: visible.length === 0, open: true };
};

export const categoryPicker = (categories, saved) => {
  const chosen = saved?.category ?? '';
  return `<div class="rv-gen-row"><span>Categoría de cierre</span>
                <div class="pick rv-catbox" data-pick data-cats>
                  <input type="hidden" name="category" value="${esc(chosen)}" />
                  <input type="text" class="pick-btn" id="iss-f-category" data-cat-search data-pick-btn data-pick-label role="combobox" aria-expanded="false" aria-controls="rv-cat-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Busca o elige la categoría" value="${esc(categoryLabel(categories, chosen))}" />
                  <ul class="pick-list" id="rv-cat-list" role="listbox" hidden>${categories.map((c) => `<li role="option" data-pick-opt="${esc(c.id)}" aria-selected="${c.id === chosen}">${esc(c.label)}</li>`).join('')}<li class="rv-catbox-none" role="presentation" hidden>Ninguna categoría coincide</li></ul>
                </div></div>`;
};
