export const HTML = '<div data-marca="mesa"><input name="otro" /><form data-act-form="otra"></form></div>';
export const ISSUE = { id: 'INC1', center: '100533', text: 'Etiquetas <en blanco> y voz', priority: 'HIGH', status: 'ASSIGNED', sisu: false, group: 'AYS SOPORTE', category: 'ECOM › SGA', notes: 'Uno: la impresora.\n\nDos: el picking <por voz>.' };
export const ISSUE_CRITICA = { ...ISSUE, priority: 'CRITICAL', sisu: true, status: 'IN_PROGRESS' };
export const ISSUE_VACIA = { id: 'INC2', center: '', text: '', priority: '', notes: '' };
export const ISSUE_SIN_DATOS = { id: 'INC3' };
export const ISSUE_RARA = { id: 'INC<4>', center: 'a"b', text: 'it\'s "x"', priority: 'RARA"', notes: '<script>' };
export const COMPLETOS = { keepTitle: ' Etiquetas ', keepDesc: ' Uno ', newTitle: 'Voz', newDesc: '\nDos\n' };
export const AVISO_INC1 = 'División de INC1 preparada. De momento no sale hacia Remedy: cuando conectemos SIGLO, actualizará la original y creará la nueva.';
