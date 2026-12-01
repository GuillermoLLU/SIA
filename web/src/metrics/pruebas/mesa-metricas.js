import '../../style.css';
import { paintCachedTheme } from '../../theme/apply.js';
import { currentLightVars } from '../../theme/print-vars.js';
import { createToast } from '../../ui/dom.js';
import { data } from '../fixture.js';
import { mountMetricsView } from '../metrics-view.js';
import { mountWorkView } from '../equipo/work-view.js';
import { pause } from './mesa-helpers.js';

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
