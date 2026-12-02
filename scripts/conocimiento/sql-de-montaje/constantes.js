import { fileURLToPath } from 'node:url';

export const ESQUEMA = fileURLToPath(new URL('../../../supabase-schema.sql', import.meta.url));
export const SKILLS_COMUNES = fileURLToPath(new URL('../../../skills/common/', import.meta.url));
export const USO = 'node scripts/conocimiento/sql-de-montaje/sql-de-montaje.js <clave-de-dueño>';
export const CLAVE_DE_DUENO = /^(?:(?!['$])[\x21-\x2b\x2d-\x7e]){1,1000}$/;
export const MARCADOR = '__SIA_OWNER_KEY__';
export const ETIQUETA = '$sia_sql$';
export const AVISO_FINAL = "notify pgrst, 'reload schema';";
export const FICHA = 'SKILL.md';
export const CABECERA_DE_SKILLS = [
  '',
  '-- ── Skills comunes de SIA ──────────────────────────────────────',
  '-- Vienen con la app (skills/common/). Comunes = scope nulo: las ve todo el',
  '-- mundo. Se actualizan en cada ejecución; las demás skills no se tocan.',
];
