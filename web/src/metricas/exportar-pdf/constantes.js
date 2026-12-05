export const CSS_DE_IMPRESION = `
  @page { size: A4 landscape; margin: 10mm; }
  html, body { margin: 0; background: #fff; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { height: auto !important; min-height: 0 !important; display: block !important; }
  .mt-view.mt-print { position: relative !important; inset: auto !important; height: auto !important; max-height: none !important; overflow: visible !important; padding: 0 4px; zoom: .8; }
  .mt-print .mt-seg { display: none !important; }
  .mt-rep-logo { position: absolute; top: 0; right: 4px; width: 34px; height: auto; }
  .mt-print .mt-grid + .mt-grid { margin-top: 16px; }
  @media screen { html { overflow: hidden; } }
  .mt-print button, .mt-print .mt-go, .mt-print .mt-dn-go, .mt-print .mt-evo-picks, .mt-print .mt-ask { display: none !important; }
  .mt-print .mt-card { break-inside: avoid; }
  .mt-print .mt-card:has(.mt-sheet-bar) { break-inside: auto; }
  .mt-print .mt-tablewrap, .mt-print .mt-scroll { max-height: none !important; overflow: visible !important; }
  .mt-print .mt-list tr { break-inside: avoid; }
  .mt-print .mt-list thead { display: table-header-group; }
  .mt-print .mt-hoy-picks { display: none !important; }
  .mt-print .mt-trio { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .mt-rep-head { margin: 0 0 14px; padding-bottom: 10px; border-bottom: 1px solid var(--mt-line); color: var(--text); }
  .mt-rep-head h1 { margin: 0 0 8px; font-size: 20px; font-weight: 600; }
  .mt-rep-head dl { display: grid; grid-template-columns: max-content 1fr; gap: 3px 14px; margin: 0; font-size: 12px; }
  .mt-rep-head dt { color: var(--mt-low); }
  .mt-rep-head dd { margin: 0; }
  .mt-rep-tab { margin: 0 0 14px; font-size: 17px; font-weight: 600; color: var(--text); }
  .mt-rep-tab.mt-rep-break { break-before: page; margin-top: 40px; padding-top: 22px; border-top: 1px solid var(--mt-line); }
  @media print { .mt-rep-tab.mt-rep-break { margin-top: 0; padding-top: 0; border-top: 0; } }
`;
export const ESPERA_DEL_MARCO_MS = 300;
export const ORDENAR = 'Arrastra para cambiar el orden (o ← → con ella elegida)';
