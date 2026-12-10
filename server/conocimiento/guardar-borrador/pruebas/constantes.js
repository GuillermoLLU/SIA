export const SIN_FICHEROS = 'el borrador no trae ficheros';
const DEMASIADOS = 'un borrador no puede pasar de 200 ficheros';
export const FICHERO_MAL = 'cada fichero necesita su ruta y su contenido como texto';
const RUTA_LARGA = 'la ruta de un fichero no puede pasar de 200 caracteres';
export const RUTA_MAL = 'hay una ruta de fichero que no vale: carpetas y nombre separados por /, con letras, números, espacios, puntos, guiones o paréntesis, que empiecen por letra, número o guion bajo y no acaben en espacio ni en punto';
const NOMBRE_LARGO = 'hay un nombre de fichero o de carpeta demasiado largo';
const CONTENIDO_LARGO = 'un fichero no puede pasar de 1.000.000 caracteres';
const RUTA_REPETIDA = 'hay dos ficheros con la misma ruta';
export const RUTA_DE_OTRA = 'hay una ruta que es a la vez fichero y carpeta de otro';
const RUTA_DE_200 = `${'a'.repeat(196)}𝒜.md`;
export const RUTAS_QUE_VALEN = ['x', '_parcial.md', 'ñandú (v2).md', 'a b/c-d_e.f.md', 'fin_', 'fin)', 'fin-', '1.md', RUTA_DE_200, `${'中'.repeat(84)}.md`, 'a/ab/abc.md'];
export const RUTAS_QUE_NO_VALEN = ['', '.', 'phases\\01.md', './x.md', 'a/./b.md', 'a//b.md', 'carpeta/', '/abs.md', '\\abs.md', '../x.md', 'a/../b.md', '.oculto', '-x.md', '(x).md', ' x.md', 'C:/x.md', 'a:b.md', 'a*b.md', 'a?b.md', 'a<b.md', 'a"b.md', 'a|b.md', 'fin.', 'fin ', 'a\tb.md', 'a\nb.md'];
export const CUERPOS_SIN_FICHEROS = [null, 5, [], '"texto"', true, {}, { files: [] }, { files: 'SKILL.md' }, { files: { path: 'SKILL.md', content: '' } }, { files: null }];
export const FICHEROS_MAL = [[null], ['SKILL.md'], [{ path: 5, content: 'x' }], [{ path: 'SKILL.md' }], [{ path: 'SKILL.md', content: null }], [{ content: 'x' }]];
export const EN_EL_LIMITE = [
  Array.from({ length: 200 }, (_, i) => ({ path: `f${i}.md`, content: 'x' })),
  [{ path: RUTA_DE_200, content: 'x' }],
  [{ path: 'SKILL.md', content: 'x'.repeat(1_000_000) }],
  [{ path: 'SKILL.md', content: '😀'.repeat(1_000_000) }],
  [{ path: 'SKILL.md', content: '' }],
];
export const CHOQUE = [{ path: 'phases', content: 'x' }, { path: 'phases/01.md', content: 'x' }, { path: 'zeta.md', content: 'x' }];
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
export const PARECIDAS = [{ path: 'notas-dos/uno.md', content: '2' }, { path: 'notas.md', content: '1' }, { path: 'notas/uno.md', content: '3' }];
export const RESTO_DE_UN_CORTE = [{ path: 'basura.md', content: 'a medias' }];
