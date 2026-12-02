const RESERVADOS = new Set(['select', 'order', 'offset', 'limit', 'columns']);

const valores = (condicion) => (condicion.startsWith('in.(') ? condicion.slice('in.('.length, -1).split(',') : [condicion.slice('eq.'.length)]);

const cumple = (fila, consulta) => [...consulta].filter(([clave]) => !RESERVADOS.has(clave)).every(([columna, condicion]) => valores(condicion).includes(String(fila[columna])));

const ID_ENTERO = /^eq\.-?\d+$/;

const idNoValido = (consulta) => consulta.has('id') && !ID_ENTERO.test(consulta.get('id'));

const NO_ES_ENTERO = { statusCode: 400, data: { message: 'invalid input syntax for type bigint' } };

const comparar = (columna, signo) => (a, b) => signo * String(a[columna]).localeCompare(String(b[columna]), 'es', { numeric: true });

const ordenValido = (filas, orden) => !orden || (orden.split('.')[0] !== '' && filas.every((fila) => orden.split('.')[0] in fila));

const ordenadas = (filas, orden) => {
  if (!orden) return filas;
  const [columna, sentido] = orden.split('.');
  return [...filas].sort(comparar(columna, sentido === 'desc' ? -1 : 1));
};

const pagina = (filas, consulta) => {
  const desde = Number(consulta.get('offset') ?? 0);
  return consulta.has('limit') ? filas.slice(desde, desde + Number(consulta.get('limit'))) : filas.slice(desde);
};

const partes = (ruta) => {
  const url = new URL(ruta, 'http://base');
  return [url.pathname.slice('/rest/v1/'.length), url.searchParams];
};

const incrustadas = (consulta) => [...(consulta.get('select') ?? '').matchAll(/(\w+)\(/g)].map(([, tabla]) => tabla);

const conIncrustadas = (tablas, filas, consulta) => filas.map((fila) => Object.fromEntries([
  ...Object.entries(fila),
  ...incrustadas(consulta).map((tabla) => [tabla, (tablas[tabla] ?? []).find((otra) => otra.id === fila[`${tabla.slice(0, -1)}_id`]) ?? null]),
]));

const representacion = (opciones, filas) => (opciones.headers.accept === 'application/vnd.pgrst.object+json' ? filas[0] : filas);

export const deTabla = (ruta) => ruta.startsWith('/rest/v1/') && !ruta.startsWith('/rest/v1/rpc/');

export const postgrestFalso = (tablas) => {
  let ultimoId = 1000;
  const tabla = (nombre) => (tablas[nombre] ??= []);
  const nueva = (nombre, fila) => {
    ultimoId += 1;
    const guardada = { id: ultimoId, ...fila };
    tabla(nombre).push(guardada);
    return guardada;
  };
  return {
    tablas,
    leer: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(consulta)) return NO_ES_ENTERO;
      const filas = tabla(nombre).filter((fila) => cumple(fila, consulta));
      if (!ordenValido(filas, consulta.get('order'))) return { statusCode: 400, data: { message: 'failed to parse order' } };
      return { statusCode: 200, data: conIncrustadas(tablas, pagina(ordenadas(filas, consulta.get('order')), consulta), consulta) };
    },
    insertar: (opciones) => {
      const [nombre] = partes(opciones.path);
      const filas = [JSON.parse(opciones.body)].flat().map((fila) => nueva(nombre, fila));
      if (opciones.headers.prefer !== 'return=representation') return { statusCode: 201, data: '' };
      return { statusCode: 201, data: representacion(opciones, filas) };
    },
    cambiar: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(consulta)) return NO_ES_ENTERO;
      const cambio = JSON.parse(opciones.body);
      const filas = tabla(nombre).filter((fila) => cumple(fila, consulta));
      filas.forEach((fila) => Object.assign(fila, cambio));
      return { statusCode: 200, data: representacion(opciones, filas) };
    },
    borrar: (opciones) => {
      const [nombre, consulta] = partes(opciones.path);
      if (idNoValido(consulta)) return NO_ES_ENTERO;
      tablas[nombre] = tabla(nombre).filter((fila) => !cumple(fila, consulta));
      return { statusCode: 204, data: '' };
    },
  };
};
