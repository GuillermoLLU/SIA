import path from 'node:path';

export const crearRinconDeLaBase = ({ workspace, bases }) => (base) => (base ? path.join(bases, base.id) : workspace);
