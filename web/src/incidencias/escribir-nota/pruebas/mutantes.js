const R = ['./reglas.test.js'];
const V = ['./vista.test.js'];
const B = ['./bridge.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta.code === codigo', cambia: 'etiqueta.code !== codigo', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: ').label', cambia: ').code', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimStart()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'texto.trim()', cambia: 'texto.trimEnd()', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'visibility: visibilidad', cambia: "visibility: 'internal'", pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta || null', cambia: 'etiqueta', pruebas: R },
  { fichero: '../ayudantes-reglas.js', busca: 'etiqueta || null', cambia: 'null', pruebas: R },
  { fichero: '../ayudantes-vista.js', busca: 'data-issue="${esc(id)}"', cambia: 'data-issue="${id}"', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: "v === 'internal'", cambia: "v !== 'internal'", pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: "${elegidaHtml('internal')}", cambia: "${elegidaHtml('private')}", pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '${QUIEN_LA_VE[visibilidad].nombre}', cambia: '${visibilidad}', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '<small>${QUIEN_LA_VE[v].para}</small>', cambia: '<small></small>', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '${esc(t.label)}', cambia: '${t.code}', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '<code>${t.code}</code>', cambia: '<code></code>', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '${VISIBILIDADES.map(opcionDeVisibilidadHtml).join(\'\')}', cambia: '', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '${ETIQUETAS.map(opcionDeEtiquetaHtml).join(\'\')}', cambia: '', pruebas: V },
  { fichero: '../ayudantes-vista.js', busca: '${ICONO_DE[visibilidad]}', cambia: '', pruebas: V },
  { fichero: '../ayudantes-bridge.js', busca: '${encodeURIComponent(id)}', cambia: '${id}', pruebas: B },
  { fichero: '../ayudantes-bridge.js', busca: 'body: nota', cambia: 'body: {}', pruebas: B },
  { fichero: '../constantes.js', busca: "para: 'Solo tú'", cambia: "para: ''", pruebas: R },
  { fichero: '../constantes.js', busca: "{ code: 'ANALISIS', label: 'Análisis' }", cambia: "{ code: 'ANALISIS', label: 'Analisis' }", pruebas: R },
  { fichero: '../constantes.js', busca: "VISIBILIDADES = ['private', 'internal', 'public']", cambia: "VISIBILIDADES = ['internal', 'private', 'public']", pruebas: R },
];
