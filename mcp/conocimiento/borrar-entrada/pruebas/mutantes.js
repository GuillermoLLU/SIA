const borrar = { fichero: '../borrar-entrada.js', pruebas: ['./borrar-entrada.test.js'] };

export const MUTANTES = [
  { ...borrar, busca: 'conAcceso({ base, proyectos }, ', cambia: '((hacer) => hacer)(' },
  { ...borrar, busca: '!entrada || ', cambia: '' },
  { ...borrar, busca: ' || !(await contextosPermitidos()).has(entrada.context_id)', cambia: '' },
  { ...borrar, busca: "select('context_id')", cambia: "select('zz')" },
  { ...borrar, busca: ".eq('id', id).maybeSingle()", cambia: '.maybeSingle()' },
  { ...borrar, busca: ".delete().eq('entry_id', id)", cambia: '.delete()' },
  { ...borrar, busca: 'if (conTrozos) return', cambia: 'if (false) return' },
  { ...borrar, busca: ".delete().eq('id', id)", cambia: '.delete()' },
  { ...borrar, busca: 'error ? ', cambia: 'false ? ' },
];
