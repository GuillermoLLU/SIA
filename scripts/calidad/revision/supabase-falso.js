import { setGlobalDispatcher } from 'undici';
import { baseFalsa, morirConElPadre, vpnDentro } from './ayudantes-falso.js';

morirConElPadre();
vpnDentro();
setGlobalDispatcher(baseFalsa(process.env.SIA_PLATFORM_URL, JSON.parse(process.env.SIA_REVISION_CUENTAS)));
