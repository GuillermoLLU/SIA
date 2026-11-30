import { esc } from '../ui/html.js';

export const categoryItem = (v, categories) => {
  const chosen = categories.find((c) => c.id === v.category);
  return { n: 1, title: 'Categoría', excerpt: chosen ? chosen.label : '', label: chosen ? 'Elegida' : 'Sin elegir', level: chosen ? 'ok' : 'low', images: 0 };
};

export const categoryStep = (categories, r, saved) => `<section class="rv-step rv-step-one" data-rstep="1">
        <div class="rv-cap"><b>Categoría de cierre</b><small class="rv-cat-now">${r.category ? `Hoy en Remedy: ${esc(r.category)}` : 'Sin categoría en Remedy'}</small></div>
        <div class="rv-text">
          <fieldset class="rv-cats" data-cats><legend>Categoría de cierre</legend>${categories.map((c) => `<label class="rv-cat"><input type="radio" class="iss-sr" name="category" value="${esc(c.id)}"${saved?.category === c.id ? ' checked' : ''} /><span>${esc(c.label)}</span></label>`).join('')}</fieldset>
        </div>
      </section>`;
