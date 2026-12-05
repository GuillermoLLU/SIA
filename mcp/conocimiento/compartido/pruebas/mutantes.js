const acceso = { fichero: '../con-acceso.js', pruebas: ['./con-acceso.test.js'] };
const contextos = { fichero: '../contextos-permitidos.js', pruebas: ['./contextos-permitidos.test.js'] };
const respuestas = { fichero: '../respuestas.js', pruebas: ['./respuestas.test.js'] };

export const MUTANTES = [
  { ...acceso, busca: 'if (!base) return texto(SIN_BASE);', cambia: '' },
  { ...acceso, busca: 'if (!proyectos.length) return texto(SIN_PROYECTOS);', cambia: '' },
  { ...acceso, busca: 'texto(SIN_BASE)', cambia: 'texto(SIN_PROYECTOS)' },
  { ...acceso, busca: 'texto(SIN_PROYECTOS)', cambia: 'texto(SIN_BASE)' },
  { ...acceso, busca: 'hacer(argumentos)', cambia: 'hacer({})' },
  { ...contextos, busca: 'if (permitidos) return permitidos;', cambia: '' },
  { ...contextos, busca: "select('id')", cambia: "select('zz')" },
  { ...contextos, busca: ".in('project_id', proyectos)", cambia: '' },
  { ...contextos, busca: '.throwOnError()', cambia: '' },
  { ...contextos, busca: 'data.map(({ id }) => id)', cambia: 'data' },
  { ...respuestas, busca: ', isError: true', cambia: '' },
  { ...respuestas, busca: 'null, 2', cambia: 'null, 0' },
];
