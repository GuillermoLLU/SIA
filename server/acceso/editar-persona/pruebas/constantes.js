export const ID = '11111111-1111-4111-8111-111111111111';
const ROL = '22222222-2222-4222-8222-222222222222';
const REGLA = '33333333-3333-4333-8333-333333333333';
const VEINTE_VISTAS = Array.from({ length: 20 }, () => 'v'.repeat(40));
export const VALIDOS = [
  [{}, null, false],
  [{ name: '  Ana B\t' }, { p_name: 'Ana B' }, false],
  [{ name: 'A' }, { p_name: 'A' }, false],
  [{ name: 'x'.repeat(80) }, { p_name: 'x'.repeat(80) }, false],
  [{ name: ` ${'x'.repeat(80)} ` }, { p_name: 'x'.repeat(80) }, false],
  [{ name: '😀'.repeat(80) }, { p_name: '😀'.repeat(80) }, false],
  [{ role: ROL }, { p_role: ROL }, true],
  [{ views: [] }, { p_views: [] }, true],
  [{ views: VEINTE_VISTAS, rule: REGLA }, { p_views: VEINTE_VISTAS, p_rule: REGLA }, true],
  [{ rule: REGLA }, { p_rule: REGLA }, false],
  [{ active: false }, { p_active: false }, true],
  [{ active: true, name: 'Ana' }, { p_name: 'Ana', p_active: true }, true],
];
export const CLAVES = ['123456', 'p'.repeat(72), '😀'.repeat(18), 'á'.repeat(36), '😀😀😀😀😀😀'];
const NOMBRE = 'El nombre necesita de 1 a 80 caracteres.';
const VISTAS = 'Las vistas tienen que ser una lista de nombres de vista.';
const CLAVE = 'La contraseña necesita de 6 a 72 caracteres; los acentos y los emojis ocupan más de uno.';
export const NO_VALIDOS = [
  [{ name: '' }, NOMBRE],
  [{ name: '   ' }, NOMBRE],
  [{ name: 'x'.repeat(81) }, NOMBRE],
  [{ name: 12 }, NOMBRE],
  [{ role: 'agente' }, 'Ese rol no existe.'],
  [{ role: null }, 'Ese rol no existe.'],
  [{ views: 'issues' }, VISTAS],
  [{ views: Array.from({ length: 21 }, () => 'issues') }, VISTAS],
  [{ views: [3] }, VISTAS],
  [{ views: [['issues']] }, VISTAS],
  [{ views: ['v'.repeat(41)] }, VISTAS],
  [{ rule: 'basic' }, 'Esa regla no existe.'],
  [{ rule: 5 }, 'Esa regla no existe.'],
  [{ active: 'no' }, 'El acceso tiene que ser sí o no.'],
  [{ active: 0 }, 'El acceso tiene que ser sí o no.'],
  [{ password: '' }, 'Escribe la contraseña nueva.'],
  [{ password: '      ' }, 'Escribe la contraseña nueva.'],
  [{ password: ' \t\n   ' }, 'Escribe la contraseña nueva.'],
  [{ password: '12345' }, CLAVE],
  [{ password: 'p'.repeat(73) }, CLAVE],
  [{ password: '😀'.repeat(19) }, CLAVE],
  [{ password: 'á'.repeat(37) }, CLAVE],
  [{ password: '😀😀😀😀😀' }, CLAVE],
  [{ password: 123456 }, CLAVE],
];
