import { permsFromRow } from '../../shared/perms.js';

export const crearPermisosEnLaBase = (estadoDeLaBase) => async (base) => (base?.powerKey ? permsFromRow((await estadoDeLaBase(base))?.me) : null);
