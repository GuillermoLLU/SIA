import { breve } from '../compartido/breve.js';
import { cola } from '../compartido/cola.js';
import { paraSusOrigenes } from '../compartido/origen.js';
import { cargarReglas, reglaPorId } from '../compartido/reglas.js';
import { desdeHace, puedeCoger, siguiente, urlDeJira } from './ayudantes.js';
import { mesaDe } from './ayudantes-suyas.js';
import { escalados } from './ayudantes-escalados.js';
import { diaDe, historico, hoy } from './ayudantes-historico.js';
import { MAX_EN_CURSO } from './constantes.js';

export const verMesa = async ({ foto, platform, visto, leerConfig }, { user, accessToken }, ahora) => {
  const { taken, issues } = foto.leer();
  const [cogidas, reglas, traspasos, movimientos] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    cargarReglas(platform, accessToken),
    platform.rpc(accessToken, 'platform_my_transfers'),
    platform.rpc(accessToken, 'platform_my_issue_events', { p_since: desdeHace(ahora) }),
  ]);
  const libres = cola(paraSusOrigenes(issues, user.groups), new Set(cogidas.map((cogida) => cogida.issue_id)), ahora, reglaPorId(reglas, user.rule).criteria);
  const mesa = mesaDe(issues, user, cogidas, traspasos);
  return {
    taken,
    remedy: foto.deRemedy(),
    free: libres.length,
    next: siguiente(issues, libres),
    maxDoing: MAX_EN_CURSO,
    canTake: puedeCoger(mesa),
    desk: mesa.map(breve),
    today: hoy(mesa, diaDe(ahora)),
    history: historico(movimientos, issues, ahora),
    escalations: { checkedAt: visto.mirado, items: escalados({ issues, cogidas, estados: visto.estados, mesa, yo: user, url: urlDeJira(leerConfig()) }) },
  };
};
