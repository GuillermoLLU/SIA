import '../../style.css';
import { paintCachedTheme } from '../../theme/apply.js';
import { currentLightVars } from '../../theme/print-vars.js';
import { createToast } from '../../ui/dom.js';
import { data } from '../fixture.js';
import { mountMetricsView } from '../metrics-view.js';
import { mountWorkView } from '../equipo/work-view.js';

const api = {
  load: async () => data(),
};

paintCachedTheme();
const toast = createToast(document.getElementById('toast'));
const view = mountMetricsView(document.getElementById('view-metrics'), {
  api, toast, setTitle: (t) => { document.title = `Mesa · ${t}`; },
  team: { id: 'equipo', label: 'Equipo soporte', mount: (host) => mountWorkView(host, { api, toast }) },
  themeVars: currentLightVars,
});
view.show();
