const P = ['./ayudantes.test.js'];
const A = '../ayudantes.js';
const O = '../ayudantes-orden.js';

export const MUTANTES = [
  { fichero: A, busca: 'porId.get(enlace.hija) ?? { id: enlace.hija }', cambia: 'porId.get(enlace.hija) ?? { id: enlace.hija, status: \'ASSIGNED\' }', pruebas: P },
  { fichero: A, busca: 'ABIERTAS.has(hija.status) &&', cambia: '', pruebas: P },
  { fichero: A, busca: '&& esMia(hija, yo, cogidas)', cambia: '', pruebas: P },
  { fichero: A, busca: '&& esMia(hija, yo, cogidas)', cambia: '|| esMia(hija, yo, cogidas)', pruebas: P },
  { fichero: A, busca: '.sort(porCriticidadYEdad)', cambia: '', pruebas: P },
  { fichero: A, busca: 'hijas.filter((hija) => !seVisita(hija))', cambia: 'hijas.filter((hija) => seVisita(hija))', pruebas: P },
  { fichero: A, busca: 'hijasDe(id,', cambia: 'hijasDe(issues[0].id,', pruebas: P },
  { fichero: O, busca: '(CRITICIDAD[b.priority] ?? 0) - (CRITICIDAD[a.priority] ?? 0)', cambia: '(CRITICIDAD[a.priority] ?? 0) - (CRITICIDAD[b.priority] ?? 0)', pruebas: P },
  { fichero: O, busca: '(CRITICIDAD[b.priority] ?? 0) -', cambia: '(CRITICIDAD[b.priority] ?? 9) -', pruebas: P },
  { fichero: O, busca: '- (CRITICIDAD[a.priority] ?? 0)', cambia: '- (CRITICIDAD[a.priority] ?? 9)', pruebas: P },
  { fichero: O, busca: 'a.reported.localeCompare(b.reported)', cambia: 'b.reported.localeCompare(a.reported)', pruebas: P },
  { fichero: O, busca: 'a.id.localeCompare(b.id)', cambia: 'b.id.localeCompare(a.id)', pruebas: P },
  { fichero: O, busca: ' || a.id.localeCompare(b.id)', cambia: '', pruebas: P },
];
