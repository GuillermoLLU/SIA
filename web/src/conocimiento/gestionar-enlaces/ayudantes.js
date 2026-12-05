export const piezas = (dependencias) => {
  const pieza = (id) => document.getElementById(id);
  const caja = pieza('settings-links');
  return {
    ...dependencias,
    caja,
    lista: caja.querySelector('.dir-list'),
    actualizar: caja.querySelector('.dir-refresh'),
    ventanaDeNotas: pieza('link-notes-modal'),
    tituloDeNotas: pieza('link-notes-title'),
    cuerpoDeNotas: pieza('link-notes-body'),
    cerrarNotas: pieza('link-notes-close'),
    formulario: pieza('link-edit'),
    proyecto: pieza('link-f-project'),
    titulo: pieza('link-f-title'),
    url: pieza('link-f-url'),
    notas: pieza('link-f-notes'),
    fichero: pieza('link-f-image'),
    vistaPrevia: pieza('link-f-image-prev'),
    infoDeImagen: pieza('link-f-image-info'),
    elegir: pieza('link-f-image-pick'),
    quitar: pieza('link-f-image-clear'),
    error: pieza('link-f-err'),
    eliminar: pieza('link-f-delete'),
    cancelar: pieza('link-f-cancel'),
    guardar: pieza('link-f-save'),
    puedeEditar: false,
    proyectos: [],
    enlaces: [],
    fallo: null,
    imagen: null,
    editando: null,
  };
};
