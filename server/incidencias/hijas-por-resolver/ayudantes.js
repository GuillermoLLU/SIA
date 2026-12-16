import { enlacesDe, hijasDe } from '../compartido/ayudantes-familia.js';
import { ABIERTAS } from '../compartido/constantes.js';
import { esMia } from '../compartido/es-mia.js';
import { porCriticidadYEdad } from './ayudantes-orden.js';

export const hijasPorResolver = (id, issues, deSia, cogidas, yo) => {
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  const hijas = hijasDe(id, enlacesDe(issues, deSia)).map((enlace) => porId.get(enlace.hija) ?? { id: enlace.hija });
  const seVisita = (hija) => ABIERTAS.has(hija.status) && esMia(hija, yo, cogidas);
  return { children: hijas.filter(seVisita).sort(porCriticidadYEdad).map((hija) => hija.id), skipped: hijas.filter((hija) => !seVisita(hija)).map((hija) => hija.id) };
};
