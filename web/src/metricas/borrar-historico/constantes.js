export const FASES = [{ id: 'clear', label: 'Borrar lo guardado en este ordenador', usual: 5 }];
export const SONDEO_MS = 400;
export const PASO_MS = 200;
export const ASENTADO_MS = 2000;
export const CALCULANDO = 'Calculando cuánto queda…';
export const AVISO = 'Histórico eliminado: la próxima carga empieza de cero.';
export const SIN_CONFIRMAR = 'Enciende el interruptor para activar el botón.';
export const CONFIRMADO = 'Listo: ya puedes eliminarlo.';
export const SIN_NOVEDADES = Symbol('sin novedades del avance');
export const VENTANA = `<div class="mt-modal" data-marca="ventana-del-borrado" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="mt-modal-title">
      <header class="mt-modal-head"><h3 id="mt-modal-title">Eliminar el histórico</h3><button class="mt-modal-x" data-close data-marca="cerrar-la-ventana-del-borrado" aria-label="Cerrar">×</button></header>
      <div class="mt-modal-body"><div class="mt-warn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>
        <div><b>Esta acción no se puede deshacer</b>
          <span>Se borran en este ordenador las incidencias guardadas, sus cambios y sus notas, y las métricas calculadas. Para recuperarlo hay que volver a cargarlo desde Snowflake o desde un CSV. Snowflake no se toca.</span></div>
      </div>
      <label class="mt-switch" data-marca="interruptor-del-borrado"><input type="checkbox" data-switch data-marca="confirmar-el-borrado"><i></i><span><b>Sí, quiero borrar el histórico</b><small data-switch-hint data-marca="pista-del-borrado">${SIN_CONFIRMAR}</small></span></label></div>
      <footer class="mt-modal-foot"><button class="mt-btn" data-close data-marca="cancelar-el-borrado">Cancelar</button><button class="mt-btn mt-danger" data-go data-marca="eliminar-el-historico" disabled>Eliminar histórico</button></footer></div>`;
