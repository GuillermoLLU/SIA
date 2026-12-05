import { permsFromRow } from '../compartido/perms.js';

export const crearPermisosEnLaBase = (estadoDeLaBase) => async (base) => (base?.powerKey ? permsFromRow((await estadoDeLaBase(base))?.me) : null);
