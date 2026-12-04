export const DESDE_EL_ANO = 2020;
export const DIA = 1440;
export const MS_POR_MINUTO = 6e4;
export const MS_POR_DIA = 864e5;
export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const LADOS = { from: 'Desde', to: 'Hasta' };
const TITULO = 'Construir la consulta de un periodo';
const PISTA = 'Las incidencias del grupo AYS SOPORTE abiertas en ese periodo, con sus notas, hijas e historial. Se copia y se ejecuta en Snowflake con tu cuenta; SIA no la ejecuta.';
export const COPIADA = 'Consulta copiada.';
export const SIN_COPIAR = 'No se ha podido copiar: selecciona la consulta y cópiala a mano.';
export const VENTANA = `<div class="mt-modal mt-modal-wide" data-marca="ventana-de-la-consulta" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="mt-modal-title">
      <header class="mt-modal-head"><h3 id="mt-modal-title">${TITULO}</h3></header>
      <div class="mt-modal-body"><div class="mt-sql-cal" data-cal data-marca="periodo-de-la-consulta"></div>
        <p class="mt-modal-hint">${PISTA}</p>
        <p class="mt-modal-err" data-err data-marca="error-de-la-consulta" hidden></p>
        <pre class="mt-sql" data-out data-marca="la-consulta" hidden></pre></div>
      <footer class="mt-modal-foot"><button class="mt-btn" data-copy data-marca="copiar-la-consulta" hidden>Copiar</button><button class="mt-btn mt-primary" data-build data-marca="construir-la-consulta">Construir</button></footer></div>`;
