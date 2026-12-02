import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../sql-de-montaje.js', import.meta.url));
export const E2E = { timeout: 30_000 };
export const ESQUEMA = "check ('__SIA_OWNER_KEY__');\ninsert ('__SIA_OWNER_KEY__');\nnotify pgrst, 'reload schema';\n";
export const CABECERA = `
-- ── Skills comunes de SIA ──────────────────────────────────────
-- Vienen con la app (skills/common/). Comunes = scope nulo: las ve todo el
-- mundo. Se actualizan en cada ejecución; las demás skills no se tocan.
`;
export const DEMO = { id: 'demo', ficheros: [{ path: 'SKILL.md', content: '---\ncommandLabel: "Demo"\nversion: 1.2.3\n---\nTexto con \'comillas\' y $$ dólares' }, { path: 'phases/01.md', content: 'fase 1' }] };
export const SQL_DE_DEMO = `
insert into public.skills (id, label, description, category, version, enabled, scope, updated_at)
values ($sia_sql$demo$sia_sql$, $sia_sql$Demo$sia_sql$, $sia_sql$$sia_sql$, $sia_sql$$sia_sql$, $sia_sql$1.2.3$sia_sql$, true, null, now())
on conflict (id) do update set label = excluded.label, description = excluded.description, category = excluded.category, version = excluded.version, enabled = excluded.enabled, scope = null, updated_at = now();
delete from public.skill_files where skill_id = $sia_sql$demo$sia_sql$;
insert into public.skill_files (skill_id, path, content) values
  ($sia_sql$demo$sia_sql$, $sia_sql$SKILL.md$sia_sql$, $sia_sql$---
commandLabel: "Demo"
version: 1.2.3
---
Texto con 'comillas' y $$ dólares$sia_sql$),
  ($sia_sql$demo$sia_sql$, $sia_sql$phases/01.md$sia_sql$, $sia_sql$fase 1$sia_sql$);
`;
export const APAGADA = { id: 'apagada', ficheros: [{ path: 'SKILL.md', content: '---\ncommandDescription: "Lo que hace"\ncategory: data\nenabled: false\n---\n' }] };
export const CLAVES_QUE_VALEN = ['a', '!', '+', '-', '~', '"', '%', '&', '(', '#', '\\', 'clave-del-dueno', 'x'.repeat(1000)];
export const CLAVES_QUE_NO_VALEN = [['a b'], ['a', 'b'], ["a'b"], ['a$b'], ['a,b'], ['ñ'], ['a\tb'], ['a\nb'], [' a'], ['a '], ['\u007f'], ['x'.repeat(1001)]];
