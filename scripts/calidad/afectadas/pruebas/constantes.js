import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../afectadas.js', import.meta.url));
export const IDENTIDAD = ['-c', 'user.name=prueba', '-c', 'user.email=prueba@sia.test', '-c', 'commit.gpgsign=false'];
export const BASE = {
  'web/src/acceso/README.md': '# acceso',
  'web/src/acceso/bloquear/bloquear.js': 'a',
  'web/src/acceso/compartido/x.js': 'a',
  'web/src/acceso/desbloquear/puerta.js': 'a',
  'server/acceso/README.md': '# acceso',
  'server/acceso/bloquear/rutas.js': 'a',
  'mcp/conocimiento/README.md': '# conocimiento',
  'mcp/conocimiento/borrar-entrada/borrar-entrada.js': 'a',
  'scripts/calidad/README.md': '# calidad',
  'scripts/calidad/unitarias/unitarias.js': 'a',
  'web/src/issues/issues-view.js': 'a',
  'web/src/chat/conversation/view.js': 'a',
  'docs/normas.md': 'a',
  'package.json': '{}',
};
