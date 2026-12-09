import '../../style.css';
import { pintarElTemaGuardado } from '../../apariencia/pintar-el-tema-guardado/pintar-el-tema-guardado.js';
import { createToast } from '../../ui/dom.js';
import { data, PESTANAS } from '../fixture.js';
import { mountMetricsView } from '../metrics-view.js';
import { mountWorkView } from '../equipo/work-view.js';

const api = {
  load: async () => data(),
};

pintarElTemaGuardado();
const toast = createToast(document.getElementById('toast'));
const view = mountMetricsView(document.getElementById('view-metrics'), {
  api, toast, setTitle: (t) => { document.title = `Mesa · ${t}`; },
  pestanas: PESTANAS,
  team: { id: 'equipo', label: 'Equipo soporte', mount: (host) => mountWorkView(host, { api, toast }) },
});
view.show();
