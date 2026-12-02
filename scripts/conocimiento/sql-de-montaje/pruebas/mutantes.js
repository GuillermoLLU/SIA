const montaje = { fichero: '../montaje.js', pruebas: ['./montaje.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./montaje.test.js', './ayudantes.test.js'] };

export const MUTANTES = [
  { ...montaje, busca: 'replaceAll(MARCADOR', cambia: 'replace(MARCADOR' },
  { ...montaje, busca: '.replace(AVISO_FINAL', cambia: '.replaceAll(AVISO_FINAL' },
  { ...montaje, busca: '(aviso) => `${sqlDeSkills(skills)}\\n${aviso}`', cambia: '`${sqlDeSkills(skills)}\\n${AVISO_FINAL}`' },
  { ...montaje, busca: '${sqlDeSkills(skills)}\\n${aviso}', cambia: '${aviso}${sqlDeSkills(skills)}\\n' },
  { ...montaje, busca: '${sqlDeSkills(skills)}\\n${aviso}', cambia: '${sqlDeSkills(skills)}${aviso}' },
  { ...montaje, busca: 'const clave = claveDe(argumentos)', cambia: 'const [clave] = argumentos' },
  { ...ayudantes, busca: '`${texto}${ETIQUETA}`.indexOf', cambia: 'texto.indexOf' },
  { ...ayudantes, busca: '`${texto}${ETIQUETA}`.indexOf(ETIQUETA) !== texto.length', cambia: 'texto.includes(ETIQUETA)' },
  { ...ayudantes, busca: ' !== texto.length', cambia: ' > texto.length' },
  { ...ayudantes, busca: 'path === FICHA', cambia: 'path.endsWith(FICHA)' },
  { ...ayudantes, busca: '  if (!ficha) return [];\n', cambia: '' },
  { ...ayudantes, busca: '${literal(id)}, ${literal(label)}', cambia: '${literal(label)}, ${literal(id)}' },
  { ...ayudantes, busca: '${literal(description)}, ${literal(category)}', cambia: '${literal(category)}, ${literal(description)}' },
  { ...ayudantes, busca: '${enabled}, null', cambia: 'true, null' },
  { ...ayudantes, busca: '${literal(path)}, ${literal(content)}', cambia: '${literal(content)}, ${literal(path)}' },
  { ...ayudantes, busca: ".join(',\\n')", cambia: ".join('\\n')" },
  { ...ayudantes, busca: 'skills.flatMap(sqlDeSkill)', cambia: 'skills.map(sqlDeSkill)' },
  { ...ayudantes, busca: '...CABECERA_DE_SKILLS, ', cambia: '' },
  { ...ayudantes, busca: ".join('\\n')}\\n`", cambia: ".join('\\n')}`" },
  { ...ayudantes, busca: "argumentos.join(' ')", cambia: "argumentos.join('')" },
  { ...ayudantes, busca: "argumentos.join(' ')", cambia: 'argumentos[0]' },
  { ...ayudantes, busca: '!clave.trim()', cambia: '!clave' },
  { ...ayudantes, busca: '!CLAVE_DE_DUENO.test(clave)', cambia: 'CLAVE_DE_DUENO.test(clave)' },
  { ...ayudantes, busca: '  if (!CLAVE_DE_DUENO.test(clave)) throw', cambia: '  if (false) throw' },
];
