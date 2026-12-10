const aceptar = { fichero: '../aceptar-sin-preguntar.js', pruebas: ['./aceptar-sin-preguntar.test.js'] };

export const MUTANTES = [
  { ...aceptar, busca: "evento?.type === 'permission.requested' && ", cambia: 'evento && ' },
  { ...aceptar, busca: ' && !evento.data.resolvedByHook', cambia: '' },
  { ...aceptar, busca: "  if (mensaje.method !== 'autoModeSwitch.request') return false;\n", cambia: '' },
  { ...aceptar, busca: 'return true', cambia: 'return false' },
];
