export const TABLAS = {
  projects: [{ id: 1, name: 'SISU', description: 'Conocimiento de SISU' }, { id: 2, name: 'SGA', description: 'Conocimiento de SGA' }, { id: 3, name: 'Vacío', description: 'Conocimiento de Vacío' }],
  contexts: [{ id: 10, project_id: 1 }, { id: 11, project_id: 2 }, { id: 12, project_id: 1 }],
  context_entries: [{ id: 100, context_id: 10 }, { id: 101, context_id: 12 }, { id: 102, context_id: 11 }, { id: 103, context_id: 99 }],
};
export const PROYECTOS = [{ id: 2, name: 'SGA', entries: 1 }, { id: 1, name: 'SISU', entries: 2 }, { id: 3, name: 'Vacío', entries: 0 }];
