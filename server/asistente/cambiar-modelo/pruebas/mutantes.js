const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./ayudantes.test.js', './cambiar-modelo.test.js'] };
const cambio = { fichero: '../ayudantes-cambio.js', pruebas: ['./cambiar-modelo.test.js'] };
const cambiar = { fichero: '../cambiar-modelo.js', pruebas: ['./cambiar-modelo.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: '.trim()', cambia: '' },
  { ...ayudantes, busca: 'hallada && ', cambia: '' },
  { ...ayudantes, busca: '.find(', cambia: '.findLast(' },
  { ...cambio, busca: '    rechazar(chat, OTRO_MODELO);\n', cambia: '' },
  { ...cambio, busca: '    rechazar(chat, OTRO_ESFUERZO);\n', cambia: '' },
  { ...cambio, busca: '    rechazar(chat, OTRO_MODELO);\n    return;', cambia: '    rechazar(chat, OTRO_MODELO);' },
  { ...cambio, busca: 'modelo.efforts.includes(chat.esfuerzo) ? chat.esfuerzo : null', cambia: 'chat.esfuerzo' },
  { ...cambio, busca: 'modelo.efforts.includes(chat.esfuerzo) ? chat.esfuerzo : null', cambia: 'null' },
  { ...cambio, busca: 'via: null, ', cambia: '' },
  { ...cambio, busca: 'modelo.provider && ', cambia: '' },
  { ...cambio, busca: 'esfuerzo && ', cambia: '' },
  { ...cambio, busca: '?.efforts.includes(esfuerzo)', cambia: '?.efforts' },
  { ...cambio, busca: '  chat.esfuerzo = esfuerzo;\n', cambia: '' },
  { ...cambio, busca: 'modelVia: null', cambia: 'modelVia: chat.via ?? 1' },
  { ...cambiar, busca: 'if (!orden) return false;', cambia: 'if (!orden) return true;' },
  { ...cambiar, busca: "orden.que === 'model' ? cambiarAlModelo : cambiarElEsfuerzo", cambia: 'cambiarAlModelo' },
  { ...cambiar, busca: 'if (!chat.ocupado) ', cambia: '' },
  { ...cambiar, busca: 'return true', cambia: 'return false' },
];
