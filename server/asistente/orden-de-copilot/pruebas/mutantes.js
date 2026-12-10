const orden = { fichero: '../orden-de-copilot.js', pruebas: ['./orden-de-copilot.test.js'] };

export const MUTANTES = [
  { ...orden, busca: 'comspec = CMD', cambia: 'comspec = ORDEN' },
  { ...orden, busca: 'encontrar() || ORDEN', cambia: 'ORDEN' },
  { ...orden, busca: 'encontrar() || ORDEN', cambia: 'encontrar() ?? ORDEN' },
  { ...orden, busca: 'isWin && ', cambia: '' },
  { ...orden, busca: 'GUION_DE_WINDOWS.test(ruta)', cambia: 'true' },
  { ...orden, busca: 'GUION_DE_WINDOWS.test(ruta)', cambia: 'false' },
  { ...orden, busca: "'/c', ruta, ...argumentos", cambia: "'/c', ...argumentos, ruta" },
  { ...orden, busca: "'/c', ", cambia: '' },
  { ...orden, busca: 'cmd: comspec', cambia: 'cmd: ruta' },
  { ...orden, busca: 'args: argumentos', cambia: 'args: []' },
];
