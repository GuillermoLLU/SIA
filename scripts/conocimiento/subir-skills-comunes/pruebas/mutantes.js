const conexion = { fichero: '../conexion.js', pruebas: ['./conexion.test.js'] };
const cuales = { fichero: '../elegidas.js', pruebas: ['./elegidas.test.js'] };
const subir = { fichero: '../subir.js', pruebas: ['./subir.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./subir.test.js'] };

export const MUTANTES = [
  { ...conexion, busca: 'url = \'\'', cambia: 'url' },
  { ...conexion, busca: 'clave = \'\'', cambia: 'clave' },
  { ...conexion, busca: '!url.trim()', cambia: '!url' },
  { ...conexion, busca: '!clave.trim()', cambia: '!clave' },
  { ...conexion, busca: '!DIRECCION.test(url)', cambia: 'false' },
  { ...conexion, busca: '!CLAVE.test(clave)', cambia: 'false' },
  { ...conexion, busca: 'return { url, clave }', cambia: 'return { url: clave, clave: url }' },
  { ...cuales, busca: '!skills.some', cambia: 'skills.some' },
  { ...cuales, busca: 'skill.id === id', cambia: 'skill.id.includes(id)' },
  { ...cuales, busca: 'ajena !== undefined', cambia: 'ajena' },
  { ...cuales, busca: 'pedidas.length ? ', cambia: 'true ? ' },
  { ...cuales, busca: 'pedidas.includes(id)', cambia: '!pedidas.includes(id)' },
  { ...cuales, busca: 'skills.filter(({ id }) => pedidas.includes(id))', cambia: 'pedidas.map((id) => ({ id }))' },
  { ...subir, busca: 'path === FICHA', cambia: 'path.endsWith(FICHA)' },
  { ...subir, busca: '  if (!ficha) throw new Error(\'sin SKILL.md, omitida\');\n', cambia: '' },
  { ...subir, busca: 'await exigir(base.from(\'skills\').upsert', cambia: 'await (base.from(\'skills\').upsert' },
  { ...subir, busca: 'await exigir(base.from(\'skill_files\').delete()', cambia: 'await (base.from(\'skill_files\').delete()' },
  { ...subir, busca: 'await exigir(base.from(\'skill_files\').insert', cambia: 'await (base.from(\'skill_files\').insert' },
  { ...subir, busca: 'skill_id: id, ...fichero', cambia: '...fichero' },
  { ...subir, busca: ', updated_at: new Date().toISOString()', cambia: '' },
  { ...ayudantes, busca: 'if (error) throw', cambia: 'if (!error) throw' },
  { ...ayudantes, busca: 'await consulta', cambia: 'consulta' },
];
