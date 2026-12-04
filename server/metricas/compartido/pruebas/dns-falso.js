import { DIRECCION } from './constantes-e2e.js';

export const lookup = async () => [{ address: DIRECCION[process.env.SIA_E2E_VPN ?? 'dentro'], family: 4 }];
