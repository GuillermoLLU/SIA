const traducciones = { fichero: '../traducciones.js', pruebas: ['./traducciones.test.js'] };

export const MUTANTES = [
  { ...traducciones, busca: 'hecha?.nota === nota', cambia: 'hecha?.nota !== nota' },
  { ...traducciones, busca: 'hecha?.nota === nota', cambia: 'hecha' },
  { ...traducciones, busca: 'hechas.set(id, nueva);', cambia: '' },
  { ...traducciones, busca: 'if (hechas.get(id) === nueva) hechas.delete(id);', cambia: 'hechas.delete(id);' },
  { ...traducciones, busca: 'if (hechas.get(id) === nueva) hechas.delete(id);', cambia: '' },
];
