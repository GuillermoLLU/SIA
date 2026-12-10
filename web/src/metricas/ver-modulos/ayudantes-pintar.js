import { esc } from '../../ui/html.js';
import { selectorDeModulos } from './ayudantes-selector.js';
import { vistaDeModulos } from './ayudantes-vista.js';
import { mezclaComparada } from '../compartido/ayudantes-mezcla.js';
import { losQueMas } from '../compartido/ayudantes-filas.js';

const aviso = (t) => `<p class="mt-note">Esta pestaña no compara empresas: cada una recibe trabajo distinto. Se ve solo ${esc(t.name(0))}.</p>`;

const queTocaCadaUno = (t, filas) => {
  const { m } = t;
  const definicion = [{ head: 'Módulo' }, ...losQueMas(m, 'mo', filas, 12), { head: 'Centro' }, ...losQueMas(m, 'ce', filas, 8), { head: 'Tema', note: 'El principal del título.' }, ...losQueMas(m, 'tp', filas, 8)];
  return t.grid(selectorDeModulos(t), t.ch.card('Qué toca cada uno', mezclaComparada(t, definicion, filas, 'Incidencias'),
    { span: 's12', sub: `En qué se ha especializado cada uno: sus incidencias de cada módulo, centro y tema y qué parte son de lo suyo${m.perHead() && m.S.sides.some((x) => !x.people) ? '; las de la empresa, la media por persona de su equipo' : ''}. Clic en una fila para filtrar.` }));
};

export const pintarModulos = (t, filas, filasDe) => {
  if (t.m.CMP() && !t.m.perHead()) return t.m.alone(() => vistaDeModulos(t, filasDe(), aviso(t), filasDe));
  if (t.m.CMP()) return queTocaCadaUno(t, filas);
  return vistaDeModulos(t, filas, '', filasDe);
};
