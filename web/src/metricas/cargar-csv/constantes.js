export const FASES = [
  { id: 'download', label: 'Leer el CSV y guardar sus incidencias', usual: 5 },
  { id: 'compute', label: 'Recalcular el informe', usual: 35 },
];
export const SONDEO_MS = 400;
export const PASO_MS = 200;
export const FIN_MS = 450;
export const ASENTADO_MS = 2000;
export const BYTES_POR_MEGA = 1048576;
export const CIFRAS = new Intl.NumberFormat('es-ES');
export const NOMBRE_DE_CSV = /^[^/\\]{1,200}$/;
export const NO_ES_CSV = 'Elige un fichero .csv.';
export const CANCELADO = 'Cancelado: no ha entrado nada nuevo.';
export const CANCELANDO = 'Cancelando…';
export const CANCELAR = 'Cancelar';
export const SIN_CANCELAR = { cancelled: false };
export const ABRIENDO = 'Abriendo las métricas con los datos nuevos…';
export const HECHO = 'Hecho';
export const SIN_NOVEDADES = Symbol('sin novedades del avance');
export const VENTANA = `<div class="mt-modal" data-marca="ventana-del-csv" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="mt-modal-title">
      <header class="mt-modal-head"><h3 id="mt-modal-title">Cargar un CSV de Remedy</h3><button class="mt-modal-x" data-close data-marca="cerrar-la-ventana-del-csv" aria-label="Cerrar">×</button></header>
      <div class="mt-modal-body"><label class="mt-drop" data-drop data-marca="elegir-el-csv" tabindex="0">
        <input type="file" accept=".csv,text/csv" hidden data-file data-marca="fichero-del-csv">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><b data-drop-title data-marca="nombre-del-csv">Arrastra aquí el CSV</b><span>o <u>elígelo en tu equipo</u></span>
      </label>
      <p class="mt-modal-hint">La consulta completa de Remedy, con notas e historial. Se suma al repositorio local: lo más reciente que ya esté guardado no se pisa.</p>
      <p class="mt-modal-err" data-err data-marca="error-del-csv" hidden></p></div>
      <footer class="mt-modal-foot"><button class="mt-btn" data-close data-marca="cancelar-la-ventana-del-csv">Cancelar</button><button class="mt-btn mt-primary" data-go data-marca="cargar-el-csv" disabled>Cargar CSV</button></footer></div>`;
