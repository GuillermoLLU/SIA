export const ROL = '22222222-2222-2222-2222-222222222222';
const REGLA = '33333333-3333-3333-3333-333333333333';

export const VALIDOS = [
  [{ name: 'A', views: [] }, { p_name: 'A', p_views: [], p_rule: null }],
  [{ name: 'x'.repeat(40), views: Array.from({ length: 20 }, () => 'v'.repeat(40)), rule: REGLA }, { p_name: 'x'.repeat(40), p_views: Array.from({ length: 20 }, () => 'v'.repeat(40)), p_rule: REGLA }],
  [{ name: '  Supervisión\t', views: ['people', 'lab'], rule: null }, { p_name: 'Supervisión', p_views: ['people', 'lab'], p_rule: null }],
  [{ name: 'Soporte', views: ['issues'], rule: 'basic' }, { p_name: 'Soporte', p_views: ['issues'], p_rule: null }],
  [{ name: ` ${'x'.repeat(40)} `, views: ['issues'] }, { p_name: 'x'.repeat(40), p_views: ['issues'], p_rule: null }],
  [{ name: '😀'.repeat(40), views: [] }, { p_name: '😀'.repeat(40), p_views: [], p_rule: null }],
];
const NOMBRE = 'Ponle al rol un nombre de 1 a 40 caracteres.';
const VISTAS = 'Las vistas del rol tienen que ser una lista de nombres de vista.';
export const NO_VALIDOS = [
  [{}, NOMBRE],
  [null, NOMBRE],
  [[], NOMBRE],
  [7, NOMBRE],
  [{ name: '', views: [] }, NOMBRE],
  [{ name: '   ', views: [] }, NOMBRE],
  [{ name: 'x'.repeat(41), views: [] }, NOMBRE],
  [{ name: '😀'.repeat(41), views: [] }, NOMBRE],
  [{ name: 12, views: [] }, NOMBRE],
  [{ name: 'Agente' }, VISTAS],
  [{ name: 'Agente', views: 'issues' }, VISTAS],
  [{ name: 'Agente', views: Array.from({ length: 21 }, () => 'issues') }, VISTAS],
  [{ name: 'Agente', views: ['issues', 3] }, VISTAS],
  [{ name: 'Agente', views: ['v'.repeat(41)] }, VISTAS],
  [{ name: 'Agente', views: [['issues']] }, VISTAS],
  [{ name: 'Agente', views: [], rule: 'otra' }, 'Esa regla no existe.'],
  [{ name: 'Agente', views: [], rule: 5 }, 'Esa regla no existe.'],
];
