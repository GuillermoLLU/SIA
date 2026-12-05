const ROL = '22222222-2222-4222-8222-222222222222';
const PROYECTO = 'a'.repeat(64);
export const NUEVA = { id: '77777777-7777-4777-8777-777777777777', email: 'ana@sia.test', name: 'Ana', role: null };
const EMAIL_MAXIMO = `${'a'.repeat(245)}@sia.test`;
export const VALIDOS = [
  [{ email: 'a@b.c', name: 'A', password: '123456' }, { email: 'a@b.c', name: 'A', password: '123456', role: null }, []],
  [{ email: EMAIL_MAXIMO, name: 'x'.repeat(80), password: 'p'.repeat(72), role: ROL, projects: Array.from({ length: 1000 }, () => PROYECTO) }, { email: EMAIL_MAXIMO, name: 'x'.repeat(80), password: 'p'.repeat(72), role: ROL }, Array.from({ length: 1000 }, () => PROYECTO)],
  [{ email: '  Ana@SIA.Test ', name: '  Ana\t', password: ' clave con espacios ', role: null, projects: [] }, { email: 'ana@sia.test', name: 'Ana', password: ' clave con espacios ', role: null }, []],
  [{ email: 'ana@sia.test', name: '😀'.repeat(80), password: '😀'.repeat(18), projects: [PROYECTO] }, { email: 'ana@sia.test', name: '😀'.repeat(80), password: '😀'.repeat(18), role: null }, [PROYECTO]],
  [{ email: 'ana@sia.test', name: 'Ana', password: 'á'.repeat(36) }, { email: 'ana@sia.test', name: 'Ana', password: 'á'.repeat(36), role: null }, []],
  [{ email: `  ${EMAIL_MAXIMO} `, name: ` ${'x'.repeat(80)} `, password: '123456' }, { email: EMAIL_MAXIMO, name: 'x'.repeat(80), password: '123456', role: null }, []],
];
const EMAIL = 'Email no válido.';
const NOMBRE = 'El nombre necesita de 1 a 80 caracteres.';
const CLAVE = 'La contraseña necesita de 6 a 72 caracteres; los acentos y los emojis ocupan más de uno.';
const PROYECTOS = 'Los proyectos tienen que ser una lista de proyectos de la base.';
const BIEN = { email: 'ana@sia.test', name: 'Ana', password: '123456' };
export const NO_VALIDOS = [
  [{}, EMAIL],
  [null, EMAIL],
  [[], EMAIL],
  [7, EMAIL],
  [{ ...BIEN, email: `${'a'.repeat(246)}@sia.test` }, EMAIL],
  [{ ...BIEN, email: 'sin-arroba.test' }, EMAIL],
  [{ ...BIEN, email: 'ana@sinpunto' }, EMAIL],
  [{ ...BIEN, email: 'ana maria@sia.test' }, EMAIL],
  [{ ...BIEN, email: 'ana@sia.test maria' }, EMAIL],
  [{ ...BIEN, email: '   ' }, EMAIL],
  [{ ...BIEN, email: 5 }, EMAIL],
  [{ ...BIEN, name: undefined }, NOMBRE],
  [{ ...BIEN, name: '' }, NOMBRE],
  [{ ...BIEN, name: '   ' }, NOMBRE],
  [{ ...BIEN, name: 'x'.repeat(81) }, NOMBRE],
  [{ ...BIEN, name: '😀'.repeat(81) }, NOMBRE],
  [{ ...BIEN, name: 12 }, NOMBRE],
  [{ ...BIEN, password: undefined }, 'Escribe la contraseña.'],
  [{ ...BIEN, password: '' }, 'Escribe la contraseña.'],
  [{ ...BIEN, password: '      ' }, 'Escribe la contraseña.'],
  [{ ...BIEN, password: ' \t\n   ' }, 'Escribe la contraseña.'],
  [{ ...BIEN, password: '12345' }, CLAVE],
  [{ ...BIEN, password: 'p'.repeat(73) }, CLAVE],
  [{ ...BIEN, password: '😀'.repeat(19) }, CLAVE],
  [{ ...BIEN, password: 'á'.repeat(37) }, CLAVE],
  [{ ...BIEN, password: '😀😀😀😀😀' }, CLAVE],
  [{ ...BIEN, password: 123456 }, CLAVE],
  [{ ...BIEN, role: 'agente' }, 'Ese rol no existe.'],
  [{ ...BIEN, role: 5 }, 'Ese rol no existe.'],
  [{ ...BIEN, projects: null }, PROYECTOS],
  [{ ...BIEN, projects: PROYECTO }, PROYECTOS],
  [{ ...BIEN, projects: ['b'.repeat(63)] }, PROYECTOS],
  [{ ...BIEN, projects: ['G'.repeat(64)] }, PROYECTOS],
  [{ ...BIEN, projects: [5] }, PROYECTOS],
  [{ ...BIEN, projects: [[PROYECTO]] }, PROYECTOS],
  [{ ...BIEN, projects: [`g${PROYECTO}`] }, PROYECTOS],
  [{ ...BIEN, projects: [`${PROYECTO}g`] }, PROYECTOS],
  [{ ...BIEN, projects: Array.from({ length: 1001 }, () => PROYECTO) }, PROYECTOS],
];
export const BIEN_CON_PROYECTO = { ...BIEN, projects: [PROYECTO] };
