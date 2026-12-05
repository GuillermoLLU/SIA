import { CABECERA, FILA } from './constantes-e2e.js';

export const subidasDe = (pagina) => {
  const subidas = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/csv?')) subidas.push(peticion.url()); });
  return subidas;
};

const filaGrande = (numero) => CABECERA.map((columna) => `"${columna === 'INCIDENTNUMBER' ? `INC${String(numero).padStart(12, '0')}` : FILA[columna] ?? ''}"`).join(',');

export const csvGrande = (cuantas) => ({
  name: 'grande.csv',
  mimeType: 'text/csv',
  buffer: Buffer.from(`${CABECERA.join(',')}\n${Array.from({ length: cuantas }, (_, i) => filaGrande(i + 1)).join('\n')}\n`),
});

export const respuestaDeCancelar = async (pagina) => (await pagina.waitForResponse((respuesta) => respuesta.url().includes('/metrics/cancel'))).json();
