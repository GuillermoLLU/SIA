export const piezas = (dependencias) => {
  const pieza = (id) => document.getElementById(id);
  return {
    ...dependencias,
    tarjetas: pieza('lab-cards'),
    aviso: pieza('lab-status'),
    actualizar: pieza('lab-refresh'),
    vista: pieza('view-lab'),
    trabajo: pieza('lab-work'),
    volver: pieza('lab-back'),
    nombre: pieza('lab-skill-id'),
    estado: pieza('lab-state'),
    visibilidad: pieza('lab-scope'),
    eliminar: pieza('lab-delete'),
    guardar: pieza('lab-save'),
    publicar: pieza('lab-publish'),
    pestanas: pieza('lab-file-tabs'),
    texto: pieza('lab-textarea'),
    visibilidades: [],
    ids: new Set(),
    abierta: null,
    abriendo: false,
    turno: null,
    enEspera: false,
  };
};
