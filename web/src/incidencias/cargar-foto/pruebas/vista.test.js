import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botonHtml, fechaHtml } from '../ayudantes-vista.js';
import { FOTO_ANTIGUA, FOTO_DE_HOY } from './constantes.js';

test('«Cargar CSV» es una etiqueta con la entrada de fichero escondida, que solo admite .csv', () => {
  assert.equal(botonHtml(false), '<label class="iss-load " title="" data-marca="cargar-csv">Cargar CSV<input type="file" accept=".csv,text/csv" data-csv hidden ></label>');
});

test('la fecha de una foto de hoy carga otra al pulsarla', () => {
  assert.equal(fechaHtml(FOTO_DE_HOY, false), '<label class="iss-date " title="Datos de Remedy: pulsa para cargar otro CSV" data-marca="fecha-de-la-foto">28/10 12:10<input type="file" accept=".csv,text/csv" data-csv hidden ></label>');
});

test('la fecha de una foto de otro día sale marcada, con el icono de recargar y el aviso de que no está al día', () => {
  assert.match(fechaHtml(FOTO_ANTIGUA, false), /^<label class="iss-date stale " title="Datos de Remedy sin actualizar: pulsa para cargar un CSV nuevo\. Lo medido en SIA sí es de hoy\." data-marca="fecha-de-la-foto">21\/10 10:09<svg [^]*<\/svg><input type="file" accept="\.csv,text\/csv" data-csv hidden ><\/label>$/);
});

test('mientras carga, las dos dicen «Cargando…», van ocupadas y con la entrada apagada', () => {
  assert.equal(botonHtml(true), '<label class="iss-load iss-busy" title="" data-marca="cargar-csv">Cargando…<input type="file" accept=".csv,text/csv" data-csv hidden disabled></label>');
  assert.equal(fechaHtml(FOTO_ANTIGUA, true), '<label class="iss-date stale iss-busy" title="Datos de Remedy sin actualizar: pulsa para cargar un CSV nuevo. Lo medido en SIA sí es de hoy." data-marca="fecha-de-la-foto">Cargando…<input type="file" accept=".csv,text/csv" data-csv hidden disabled></label>');
});

test('con Remedy conectado no se ofrece cargar un CSV: sin botón y la fecha, sin entrada de fichero', () => {
  assert.equal(botonHtml(false, true), '');
  assert.equal(fechaHtml(FOTO_ANTIGUA, false, true), '<span class="iss-date iss-date-remedy" title="Datos de Remedy: se vuelven a leer cada 5 minutos" data-marca="fecha-de-la-foto">21/10 10:09</span>');
});
