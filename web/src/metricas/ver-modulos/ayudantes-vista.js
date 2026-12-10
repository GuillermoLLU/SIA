import { tablaDeDuenos } from './ayudantes-duenos.js';
import { extraDeLosCentros, extraDeLosProblemas } from './ayudantes-focos.js';
import { selectorDeModulos } from './ayudantes-selector.js';
import { GRUPOS_DE_CENTROS, GRUPOS_DE_MODULOS, GRUPOS_DE_PROBLEMAS } from './constantes.js';
import { seccion } from '../compartido/ayudantes-seccion.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

const quienLleva = (t, filas) => t.ch.card('Quién lleva cada módulo', tablaDeDuenos(t.m, filas), { span: 's12', sub: `${t.ui.modNow ? 'De lo abierto ahora' : 'De lo recibido en el periodo'} con responsable: cuántas personas tocan cada módulo, cuántas llevan entre todas el 80 % y quién lleva más. Clic en un módulo o en una persona para filtrar.` });

export const vistaDeModulos = (t, filas, aviso, filasDe) => {
  const { m, ch, grid, noTheme } = t;
  return grid(selectorDeModulos(t), aviso,
    seccion('Foco en módulos'),
    ch.card('', ch.heat('pr', 'mo', 4, 14, { rows: filasDe(), skipR: sinClave, skipC: sinClave, orderR: m.PRIOS, title: true }), { span: 's12' }),
    ch.card('', ch.scorecard('mo', GRUPOS_DE_MODULOS, { id: 'md-mo', rows: filasDe('mo'), skip: sinClave, refLabel: 'Todos los módulos', title: 'Módulos' }), { span: 's12' }),
    m.S.sides[0].people ? '' : quienLleva(t, filas),
    ch.card('', ch.heat('tp', 'mo', 16, 14, { rows: filasDe(), skipR: noTheme, skipC: sinClave, title: true }), { span: 's12' }),
    seccion('Foco en centros'),
    ch.card('', ch.scorecard('ce', GRUPOS_DE_CENTROS, { id: 'md-ce', rows: filasDe('ce'), skip: sinClave, refLabel: 'Todos los centros', extra: extraDeLosCentros(m), title: 'Centros' }), { span: 's12' }),
    ch.card('', ch.heat('ce', 'mo', 18, 14, { rows: filasDe(), skipR: sinClave, skipC: sinClave, title: true }), { span: 's12' }),
    seccion('Foco en problemas'),
    ch.card('', ch.scorecard('tp', GRUPOS_DE_PROBLEMAS, { id: 'md-pb', rows: filasDe('tp'), refLabel: 'Todos los problemas', extra: extraDeLosProblemas(m), title: 'Problemas', top: 14, child: { dim: 'de', top: 8, noun: 'problemas' } }), { span: 's12' }));
};
