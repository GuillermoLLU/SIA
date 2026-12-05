export const DESDE_EL_ANO = 2020;
export const ABRE_EN_EL_ANO = 2025;
export const DIA = 1440;
export const MS_POR_MINUTO = 6e4;
export const MS_POR_DIA = 864e5;
export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const LADOS = { from: 'Desde', to: 'Hasta' };
const PISTA = 'Se traen de Snowflake las incidencias abiertas en el periodo elegido, con sus notas, hijas e historial. Lo que llegue después de ese periodo se traerá en las próximas actualizaciones.';
export const VENTANA = `<div class="mt-modal mt-modal-wide" data-marca="ventana-de-la-primera-carga" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="mt-modal-title">
      <header class="mt-modal-head"><h3 id="mt-modal-title">Primera carga</h3><button class="mt-modal-x" data-close data-marca="cerrar-la-primera-carga" aria-label="Cerrar">×</button></header>
      <div class="mt-modal-body"><div class="mt-sql-cal" data-cal data-marca="periodo-de-la-primera-carga"></div>
        <p class="mt-modal-hint">${PISTA}</p></div>
      <footer class="mt-modal-foot"><button class="mt-btn" data-close data-marca="cancelar-la-primera-carga">Cancelar</button><button class="mt-btn mt-primary" data-go data-marca="cargar-la-primera-carga">Cargar datos</button></footer></div>`;
