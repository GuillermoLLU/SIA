import { CON_ID_DE_TEXTO, ID_ENTERO, RESERVADOS } from './constantes.js';

const valores = (condicion) => (condicion.startsWith('in.(') ? condicion.slice('in.('.length, -1).split(',') : [condicion.slice('eq.'.length)]);

export const cumple = (fila, consulta) => [...consulta].filter(([clave]) => !RESERVADOS.has(clave)).every(([columna, condicion]) => valores(condicion).includes(String(fila[columna])));

export const idNoValido = (nombre, consulta) => !CON_ID_DE_TEXTO.has(nombre) && consulta.has('id') && !ID_ENTERO.test(consulta.get('id'));

export const claveDeConflicto = (opciones, consulta) => (opciones.headers.prefer?.includes('resolution=merge-duplicates') ? (consulta.get('on_conflict') ?? 'id').split(',') : null);

const comparar = (columna, signo) => (a, b) => signo * String(a[columna]).localeCompare(String(b[columna]), 'es', { numeric: true });

export const ordenValido = (filas, orden) => !orden || (orden.split('.')[0] !== '' && filas.every((fila) => orden.split('.')[0] in fila));

export const ordenadas = (filas, orden) => {
  if (!orden) return filas;
  const [columna, sentido] = orden.split('.');
  return [...filas].sort(comparar(columna, sentido === 'desc' ? -1 : 1));
};

export const pagina = (filas, consulta) => {
  const desde = Number(consulta.get('offset') ?? 0);
  return consulta.has('limit') ? filas.slice(desde, desde + Number(consulta.get('limit'))) : filas.slice(desde);
};

export const partes = (ruta) => {
  const url = new URL(ruta, 'http://base');
  return [url.pathname.slice('/rest/v1/'.length), url.searchParams];
};

const incrustadas = (consulta) => [...(consulta.get('select') ?? '').matchAll(/(\w+)\(/g)].map(([, tabla]) => tabla);

export const conIncrustadas = (tablas, filas, consulta) => filas.map((fila) => Object.fromEntries([
  ...Object.entries(fila),
  ...incrustadas(consulta).map((tabla) => [tabla, (tablas[tabla] ?? []).find((otra) => otra.id === fila[`${tabla.slice(0, -1)}_id`]) ?? null]),
]));

export const representacion = (opciones, filas) => (opciones.headers.accept === 'application/vnd.pgrst.object+json' ? filas[0] : filas);
