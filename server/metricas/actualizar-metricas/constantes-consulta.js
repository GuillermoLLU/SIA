export const PRIMERA_CARGA = '2025-01-01 00:00:00.000';
export const HORAS_DE_MARGEN = 6;
export const FORMATO_DE_FECHA = 'YYYY-MM-DD HH24:MI:SS.FF3';
export const SESION = [`ALTER SESSION SET ${['', '_NTZ', '_LTZ', '_TZ'].map((v) => `TIMESTAMP${v}_OUTPUT_FORMAT = '${FORMATO_DE_FECHA}'`).join(', ')}`];
export const SELLO = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)(?:\.(\d{3}))?/;
export const DIA = /^\d{4}-\d{2}-\d{2}$/;
export const PERIODO_NO_VALIDO = 'Periodo no válido: desde y hasta, con fecha AAAA-MM-DD, y desde no posterior a hasta.';
