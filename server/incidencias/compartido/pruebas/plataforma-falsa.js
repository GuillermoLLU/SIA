import '../../../shared/pruebas/supabase-falso.js';
import { getGlobalDispatcher } from 'undici';
import { interceptarIncidencias } from './ayudantes-plataforma.js';

interceptarIncidencias(getGlobalDispatcher().get(process.env.SIA_PLATFORM_URL), JSON.parse(process.env.SIA_E2E_INCIDENCIAS));
