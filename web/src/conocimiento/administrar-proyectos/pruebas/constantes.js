export const API_BASE = 'http://bridge.test/api';
export const PANEL = `<button type="button" class="settings-box" data-pane="administracion"><span>Administración</span></button>
<div class="settings-pane" data-pane="administracion">
  <input class="settings-input" id="project-name" type="text" />
  <button class="lab-btn primary" id="project-add">Crear proyecto</button>
  <div class="settings-status" id="project-status"></div>
  <ul class="token-list" id="project-list"></ul>
</div>`;
export const PROYECTOS = [{ id: 2, name: 'SGA', entries: 1 }, { id: 1, name: 'SISU <b>', entries: 2 }, { id: 3, name: 'Vacío', entries: 0 }];
export const FILAS = ['SGA1 entrada', 'SISU <b>2 entradas', 'Vacío0 entradas'];
export const SIN_NOMBRE = 'El nombre del proyecto necesita de 1 a 80 caracteres.';
export const YA_EXISTE = 'Ya hay un proyecto con ese nombre.';
export const NOMBRES = ['SGA', '  SGA  ', 'x'.repeat(80), 'x'.repeat(81), '', '   ', '😀 Emoji', '<b>negrita</b>'];
export const ADMINISTRADORA = { id: 'u-e2e', email: 'e2e@sia.test', name: 'Elena', views: ['admin'] };
export const BASE_E2E = {
  id: '88888888-8888-4888-8888-888888888888',
  name: 'Base SIA',
  clave: 'clave-del-dueno-e2e',
  tablas: {
    projects: [{ id: 1, name: 'SGA', description: 'Conocimiento de SGA' }],
    access_grants: [{ token: 'prj-sga', project_id: 1 }],
    access_groups: [{ token: 'prj-sga', name: 'SGA' }],
    contexts: [{ id: 10, project_id: 1, name: 'SGA' }],
    context_entries: [{ id: 100, context_id: 10 }],
  },
};
