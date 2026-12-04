const R = ['./reglas.test.js'];
const V = ['./vista.test.js'];
const FR = '../ayudantes-reglas.js';
const FV = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: FR, busca: 'estado.abierta === id', cambia: 'estado.abierta !== id', pruebas: R },
  { fichero: FR, busca: '? estado.pestana : DETALLE', cambia: '? DETALLE : estado.pestana', pruebas: R },
  { fichero: FR, busca: '? estado.pestana : DETALLE', cambia: '? estado.pestana : estado.pestana', pruebas: R },
  { fichero: FV, busca: 'p.clave === SEGUIMIENTO ? pestanaDeSeguimiento : p.nombre', cambia: 'p.nombre', pruebas: V },
  { fichero: FV, busca: "p.clave === RELACIONADAS && delMismoCentro.length", cambia: 'delMismoCentro.length', pruebas: V },
  { fichero: FV, busca: "p.clave === RELACIONADAS && delMismoCentro.length", cambia: 'p.clave === RELACIONADAS', pruebas: V },
  { fichero: FV, busca: '<span>${delMismoCentro.length}</span>', cambia: '<span>1</span>', pruebas: V },
  { fichero: FV, busca: "(clave === pestana ? '' : ' hidden')", cambia: "(clave !== pestana ? '' : ' hidden')", pruebas: V },
  { fichero: FV, busca: "(clave === pestana ? '' : ' hidden')", cambia: "''", pruebas: V },
  { fichero: FV, busca: 'aria-selected="${p.clave === pestana}"', cambia: 'aria-selected="${p.clave !== pestana}"', pruebas: V },
  { fichero: FV, busca: 'title="${esc(i.text)}"', cambia: 'title="${i.text}"', pruebas: V },
  { fichero: FV, busca: '">${esc(i.text)}</h2>', cambia: '">${i.text}</h2>', pruebas: V },
  { fichero: FV, busca: 'i.status === PENDIENTE', cambia: 'i.status !== PENDIENTE', pruebas: V },
  { fichero: FV, busca: '${oculta(DETALLE, pestana)}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${oculta(SEGUIMIENTO, pestana)}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${oculta(RELACIONADAS, pestana)}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${seguimiento}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${barra}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${detalle}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${relacionadas}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${cabecera}', cambia: '', pruebas: V },
  { fichero: FV, busca: '${datos}', cambia: '', pruebas: V },
  { fichero: FV, busca: '? grandes :', cambia: "? '' :", pruebas: V },
  { fichero: FV, busca: 'title="${AMPLIAR}"', cambia: 'title=""', pruebas: V },
  { fichero: FV, busca: 'aria-label="${AMPLIAR}"', cambia: 'aria-label=""', pruebas: V },
];
