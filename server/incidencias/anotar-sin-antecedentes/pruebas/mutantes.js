const P = ['./anotar.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '${dondeSeBusco(issue, nombres)} ', cambia: '', pruebas: P },
  { fichero: '../ayudantes.js', busca: 'EN_EL_PERIODO[dias]', cambia: 'EN_EL_PERIODO[90]', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: '  exigirLaRecurrencia(issue);', cambia: '', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: 'periodoDe(days)', cambia: 'days', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: 'ANTECEDENTES, notaSinAntecedentes', cambia: 'null, notaSinAntecedentes', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: 'nombresDeCentros(piezas.foto.leer().issues)', cambia: 'new Map()', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: 'quien.accessToken', cambia: 'null', pruebas: P },
  { fichero: '../ayudantes-anotar.js', busca: '\'anotar los antecedentes de\'', cambia: '\'\'', pruebas: P },
];
