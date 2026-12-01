// La mesa de Métricas: la vista real (metrics-view.js) sobre los datos de prueba de fixture.js, sin bridge ni sesión,
// para probarla en el navegador: cd web && npx vite → http://localhost:5220/mesa/metricas.html. Actualizar, cargar un
// CSV y borrar el histórico se simulan en memoria.
import '../src/style.css';
import { paintCachedTheme, currentLightVars } from '../src/theme/apply.js';
import { createToast } from '../src/ui/dom.js';
import { data } from '../src/metrics/fixture.js';
import { mountMetricsView } from '../src/metrics/metrics-view.js';
import { mountWorkView } from '../src/metrics/equipo/work-view.js';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let cleared = false;
const api = {
  load: async () => (cleared ? null : data()),
  ready: async () => ({}),
  update: async () => { await pause(800); cleared = false; return { counts: { inserted: 0, updated: 0, unchanged: 5, kept: 0 } }; },
  clear: async () => { await pause(300); cleared = true; return { cleared: true }; },
  progress: async () => null,
  cancel: async () => ({ cancelled: true }),
  uploadCsv: async () => { await pause(500); cleared = false; return { meta: data().meta, counts: { inserted: 5, updated: 0 } }; },
  sql: async (from, to) => `SELECT * FROM remedy WHERE reported BETWEEN '${from}' AND '${to}'`,
};

paintCachedTheme();
const toast = createToast(document.getElementById('toast'));
const view = mountMetricsView(document.getElementById('view-metrics'), {
  api, toast, setTitle: (t) => { document.title = `Mesa · ${t}`; },
  team: { id: 'equipo', label: 'Equipo soporte', mount: (host) => mountWorkView(host, { api, toast }) },
  themeVars: currentLightVars,
});
view.show();
