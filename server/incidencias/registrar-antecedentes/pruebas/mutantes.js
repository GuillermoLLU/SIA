const P = ['./registrar.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'halladas.map(hechaTexto).join(\', \')', cambia: 'halladas.map(hechaTexto).join(\',\')', pruebas: P },
  { fichero: '../ayudantes.js', busca: 'grupo de ${padre}', cambia: 'grupo de ', pruebas: P },
  { fichero: '../ayudantes-registrar.js', busca: 'exigirLaRecurrencia(await ', cambia: '(await ', pruebas: P },
  { fichero: '../ayudantes-registrar.js', busca: 'if (!found.length) throw', cambia: 'if (false) throw', pruebas: P },
  { fichero: '../ayudantes-registrar.js', busca: 'ANTECEDENTES, notaDeLosDelGrupo', cambia: 'null, notaDeLosDelGrupo', pruebas: P },
  { fichero: '../ayudantes-registrar.js', busca: 'notaDeLosDelGrupo(root, found)', cambia: 'notaDeLosDelGrupo(\'\', found)', pruebas: P },
  { fichero: '../ayudantes-registrar.js', busca: 'quien.accessToken', cambia: 'null', pruebas: P },
];
