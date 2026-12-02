export const BASE = { id: 'p-1', name: 'Base SIA', tokens: ['prj-sga', 'prj-sisu'] };
export const PUBLICADAS = [
  { id: 'comun', scope: null, enabled: true },
  { id: 'propia', scope: 'prj-sga', enabled: true },
  { id: 'ajena', scope: 'prj-otro', enabled: true },
  { id: 'apagada', scope: null, enabled: false },
];
export const FICHEROS = [
  { id: 1, skill_id: 'comun', path: 'SKILL.md', content: 'usa ITX' },
  { id: 2, skill_id: 'propia', path: 'phases/01.md', content: 'uno' },
  { id: 3, skill_id: 'propia', path: '../fuera.md', content: 'fuera' },
  { id: 4, skill_id: 'ajena', path: 'SKILL.md', content: 'ajena' },
  { id: 5, skill_id: 'apagada', path: 'SKILL.md', content: 'apagada' },
];
export const AHORA = new Date('2026-12-02T10:00:00.000Z');
export const RUTAS_SEGURAS = [
  ['SKILL.md', 'SKILL.md'],
  ['x', 'x'],
  ['phases/01.md', 'phases/01.md'],
  ['./phases\\01.md', 'phases/01.md'],
  ['a//b/./c.md', 'a/b/c.md'],
  ['a..b.md', 'a..b.md'],
  ['carpeta/c:d.md', 'carpeta/c:d.md'],
  ['carpeta/', 'carpeta'],
  ['notas:c.md', 'notas:c.md'],
  ['1:x.md', '1:x.md'],
];
export const RUTAS_INSEGURAS = ['', '.', './', '..', '../x', 'a/../x', 'a\\..\\x', '/etc/passwd', '\\x', 'C:/x', 'c:x', 'C:'];
export const IDS_QUE_NO_VALEN = ['', 'a', 'a'.repeat(65), '../fuera', 'a/b', 'a\\b', '.oculta', 'ñandú', '..'];
export const IDS_EN_EL_LIMITE = ['ab', `a${'b'.repeat(63)}`];
