export const SIN_FICHEROS = 'el borrador no trae ficheros';
export const DEMASIADOS = 'un borrador no puede pasar de 200 ficheros';
export const FICHERO_MAL = 'cada fichero necesita su ruta y su contenido como texto';
export const RUTA_LARGA = 'la ruta de un fichero no puede pasar de 200 caracteres';
export const RUTA_MAL = 'hay una ruta de fichero que no vale: carpetas y nombres de letras, números, espacios, puntos, guiones o paréntesis';
export const CONTENIDO_LARGO = 'un fichero no puede pasar de 1.000.000 caracteres';
const RUTA_REPETIDA = 'hay dos ficheros con la misma ruta';
const RUTA_DE_200 = `${'a'.repeat(196)}𝒜.md`;
export const RUTAS_QUE_VALEN = ['x', '_parcial.md', 'ñandú (v2).md', 'a b/c-d_e.f.md', 'fin_', 'fin)', 'fin-', '1.md', RUTA_DE_200];
export const RUTAS_QUE_SE_LIMPIAN = [['phases\\01.md', 'phases/01.md'], ['./a//b.md', 'a/b.md'], ['a/./b.md', 'a/b.md']];
export const RUTAS_QUE_NO_VALEN = ['', '.', '/abs.md', '\\abs.md', '../x.md', 'a/../b.md', '.oculto', '-x.md', '(x).md', ' x.md', 'C:/x.md', 'a:b.md', 'a*b.md', 'a?b.md', 'a<b.md', 'a"b.md', 'a|b.md', 'fin.', 'fin ', 'a\tb.md', 'a\nb.md'];
export const CUERPOS_SIN_FICHEROS = [{}, { files: [] }, { files: 'SKILL.md' }, { files: { path: 'SKILL.md', content: '' } }, { files: null }];
export const FICHEROS_MAL = [[null], ['SKILL.md'], [{ path: 5, content: 'x' }], [{ path: 'SKILL.md' }], [{ path: 'SKILL.md', content: null }], [{ content: 'x' }]];
export const EN_EL_LIMITE = [
  Array.from({ length: 200 }, (_, i) => ({ path: `f${i}.md`, content: 'x' })),
  [{ path: RUTA_DE_200, content: 'x' }],
  [{ path: 'SKILL.md', content: 'x'.repeat(1_000_000) }],
  [{ path: 'SKILL.md', content: '😀'.repeat(1_000_000) }],
  [{ path: 'SKILL.md', content: '' }],
];
export const FUERA_DEL_LIMITE = [
  [Array.from({ length: 201 }, (_, i) => ({ path: `f${i}.md`, content: 'x' })), DEMASIADOS],
  [[{ path: `${RUTA_DE_200}x`, content: 'x' }], RUTA_LARGA],
  [[{ path: 'SKILL.md', content: 'x'.repeat(1_000_001) }], CONTENIDO_LARGO],
  [[{ path: 'SKILL.md', content: 'x' }, { path: 'skill.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: 'phases/01.md', content: 'x' }, { path: 'phases\\01.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: '\u212A.md', content: 'x' }, { path: 'k.md', content: 'x' }], RUTA_REPETIDA],
  [[{ path: 'SKILL.md', content: 'x' }, { path: 'a*b.md', content: 'x' }], RUTA_MAL],
];
