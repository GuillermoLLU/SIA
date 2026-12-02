import { createHash } from 'node:crypto';

export const HUELLA_AJENA = createHash('sha256').update('prj-otro-e2e').digest('hex');
export const TOKEN_SGA = 'prj-sga-e2e';
export const SIN_FICHEROS = 'la skill no trae ficheros';
const DEMASIADOS = 'una skill no puede pasar de 200 ficheros';
export const FICHERO_MAL = 'cada fichero necesita su ruta y su contenido como texto';
const RUTA_LARGA = 'la ruta de un fichero no puede pasar de 200 caracteres';
export const RUTA_MAL = 'hay una ruta de fichero que no vale: carpetas y nombre separados por /, con letras, números, espacios, puntos, guiones o paréntesis, que empiecen por letra, número o guion bajo y no acaben en espacio ni en punto';
const NOMBRE_LARGO = 'hay un nombre de fichero o de carpeta demasiado largo';
const CONTENIDO_LARGO = 'un fichero no puede pasar de 1.000.000 caracteres';
const RUTA_REPETIDA = 'hay dos ficheros con la misma ruta';
const RUTA_DE_OTRA = 'hay una ruta que es a la vez fichero y carpeta de otro';
const RUTA_DE_200 = `${'a'.repeat(196)}𝒜.md`;
export const RUTAS_QUE_VALEN = ['x', '_parcial.md', 'ñandú (v2).md', 'a b/c-d_e.f.md', 'fin_', 'fin)', 'fin-', '1.md', RUTA_DE_200, `${'中'.repeat(84)}.md`, 'a/ab/abc.md'];
export const RUTAS_QUE_NO_VALEN = ['', '.', 'phases\\01.md', './x.md', 'a/./b.md', 'a//b.md', 'carpeta/', '/abs.md', '\\abs.md', '../x.md', 'a/../b.md', '.oculto', '-x.md', '(x).md', ' x.md', 'C:/x.md', 'a:b.md', 'a*b.md', 'a?b.md', 'a<b.md', 'a"b.md', 'a|b.md', 'fin.', 'fin ', 'a\tb.md', 'a\nb.md'];
export const CUERPOS_SIN_FICHEROS = [null, 5, [], '"texto"', true, {}, { files: [] }, { files: 'SKILL.md' }, { files: { path: 'SKILL.md', content: '' } }, { files: null }];
export const FICHEROS_MAL = [[null], ['SKILL.md'], [{ path: 5, content: 'x' }], [{ path: 'SKILL.md' }], [{ path: 'SKILL.md', content: null }], [{ content: 'x' }]];
export const EN_EL_LIMITE = [
  Array.from({ length: 199 }, (_, i) => ({ path: `f${i}.md`, content: 'x' })),
  [{ path: RUTA_DE_200, content: 'x' }],
  [{ path: 'otro.md', content: 'x'.repeat(1_000_000) }],
  [{ path: 'otro.md', content: '😀'.repeat(1_000_000) }],
  [{ path: 'otro.md', content: '' }],
];
const CHOQUE = [{ path: 'phases', content: 'x' }, { path: 'phases/01.md', content: 'x' }, { path: 'zeta.md', content: 'x' }];
export const FUERA_DEL_LIMITE = [
  [Array.from({ length: 201 }, (_, i) => ({ path: `f${i}.md`, content: 'x' })), DEMASIADOS],
  [[{ path: `${RUTA_DE_200}x`, content: 'x' }], RUTA_LARGA],
  [[{ path: 'SKILL.md', content: 'x'.repeat(1_000_001) }], CONTENIDO_LARGO],
  [[{ path: 'SKILL.md', content: 'x' }, { path: 'skill.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: '\u212A.md', content: 'x' }, { path: 'k.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: '\u017F.md', content: 'x' }, { path: 's.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: `a/${'中'.repeat(84)}.mdx`, content: 'x' }], NOMBRE_LARGO],
  [CHOQUE, RUTA_DE_OTRA],
  [[{ path: 'SKILL.md', content: 'x' }, { path: 'SKILL.md/otro.md', content: 'x' }], RUTA_DE_OTRA],
  [[{ path: 'Notas/uno.md', content: 'x' }, { path: 'notas', content: 'x' }], RUTA_DE_OTRA],
  [[{ path: 'SKILL.md', content: 'x' }, { path: 'a*b.md', content: 'x' }], RUTA_MAL],
];
export const MD = { path: 'SKILL.md', content: '---\ncommandLabel: Nueva\n---\n# Nueva 😀' };
export const SIN_SKILL_MD = 'falta SKILL.md';
export const SKILL_MD_VACIO = 'SKILL.md está vacío';
export const VACIOS = ['', '   ', '\n\t \n'];
export const VISIBILIDAD_NO_VALIDA = 'esa visibilidad no es de ninguno de tus proyectos';
export const COMUN_SIN_PERMISO = 'Las skills comunes solo las crea o edita quien tiene Administración. Elige un proyecto en «Visibilidad».';
export const IDS_QUE_NO_VALEN = [undefined, null, 42, ['faq'], '', 'a', 'a'.repeat(65), '-faq', 'con espacio', '../faq', 'ñandú'];
export const IDS_QUE_VALEN = ['ab', `a${'b'.repeat(63)}`, 'Faq_2-x'];
export const COMUNES = [undefined, null, ''];
export const VISIBILIDADES_QUE_NO_VALEN = ['prj-sga-e2e', 'x', 5, true, ['x'], {}];
export const FICHA = { id: 'nueva', label: 'nueva', description: '', category: '', version: '1.0.0', enabled: true };
export const FICHAS = [
  ['# sin cabecera', FICHA],
  ['x\n---\nname: no\n---', FICHA],
  ['---\nname: no', FICHA],
  ['---\n---', FICHA],
  ['---\nname: Nombre\n---', { ...FICHA, label: 'Nombre' }],
  ['---\nname: Nombre\nname\n---', { ...FICHA, label: 'Nombre' }],
  ['---\r\nname: Nombre\r\ncategory: data\r\n---\r\n# T', { ...FICHA, label: 'Nombre', category: 'data' }],
  ['---\nname: Nombre\ncommandLabel: "Etiqueta: dos"\ndescription: Larga\ncommandDescription: \'Corta\'\n---\nversion: 9', { ...FICHA, label: 'Etiqueta: dos', description: 'Corta' }],
  ['---\ndescription: d\'or "x" fin\nversion: 2.1.0\nenabled: false\n---', { ...FICHA, description: 'd\'or "x" fin', version: '2.1.0', enabled: false }],
  ['---\ndescription: Usa "hola"\ncommandLabel: "Di" algo\ncategory: \'a" \n---', { ...FICHA, label: '"Di" algo', description: 'Usa "hola"', category: '\'a"' }],
  ['---\ndescription: "a" y "b"\ncategory: ""\nversion: "it\'s"\n---', { ...FICHA, description: '"a" y "b"', version: 'it\'s' }],
  ['---\nname: "\n---', { ...FICHA, label: '"' }],
  ['---\nenabled: true\n: sin clave\nsin dos puntos\n  category :  ops  \n---', { ...FICHA, category: 'ops' }],
  ['---\nversion: 1.1.0\n---\n---\nversion: 2\n---', { ...FICHA, version: '1.1.0' }],
  ['---\ndescription: uno---dos\nenabled: false\n---', { ...FICHA, description: 'uno---dos', enabled: false }],
  ['---x\nname: a\n---', FICHA],
  ['--\nname: a\n---', FICHA],
  ['---\r\r\nname: a\n---', FICHA],
  ['name: a\n---', FICHA],
  ['---\n\n---\nname: x\n---', FICHA],
  ['---\nname: a\n-- nota\ncategory: b\n---', { ...FICHA, label: 'a', category: 'b' }],
  ['---\nname: ana\n---', { ...FICHA, label: 'ana' }],
  ['---\nname: \'di "x"\'\ncategory: "x""\ndescription: "a\rb"\n---', { ...FICHA, label: 'di "x"', category: '"x""', description: '"a\rb"' }],
];
