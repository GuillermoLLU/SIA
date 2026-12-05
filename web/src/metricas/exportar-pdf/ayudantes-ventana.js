import { esc } from '../../ui/html.js';

export const esperaHtml = (logo) => `<div class="mt-preview-wait" data-marca="espera-de-la-vista-previa" role="status" aria-live="polite"><i class="mt-boot-logo" data-marca="logo-de-la-espera" aria-hidden="true" style="--logo: url('${esc(logo)}')"></i><span>Generando vista previa…</span></div>`;

export const ventanaHtml = (logo) => `<div class="mt-modal mt-modal-preview" data-marca="vista-previa" role="dialog" aria-modal="true" aria-labelledby="mt-preview-title" tabindex="-1">
    <header class="mt-modal-head"><h3 id="mt-preview-title" data-marca="titulo-de-la-vista-previa">Vista previa</h3><button class="mt-modal-x" data-close data-marca="cerrar-la-vista-previa" aria-label="Cerrar">×</button></header>
    <div class="mt-preview-tabs" data-tabs data-marca="pestanas-de-la-vista-previa"></div>
    <div class="mt-preview-body">${esperaHtml(logo)}<div class="mt-preview-page" data-sheet></div></div>
    <footer class="mt-modal-foot"><button class="mt-btn mt-primary" data-print data-marca="exportar-el-pdf" disabled>Exportar PDF</button></footer></div>`;
