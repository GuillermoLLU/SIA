import { Readable } from 'node:stream';

const filas = () => JSON.parse(process.env.SIA_E2E_SNOWFLAKE ?? '[]');

const ejecutar = ({ streamResult, complete }) => {
  if (!streamResult) return complete(null);
  complete(null, { getNumRows: () => filas().length });
  return { streamRows: () => Readable.from(filas()) };
};

const conectar = () => ({ connectAsync: async () => {}, execute: ejecutar, destroy: (alCerrar) => alCerrar() });

export default { configure: () => {}, createConnection: conectar };
