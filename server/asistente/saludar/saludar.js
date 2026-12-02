import { mandar } from '../compartido/mandar.js';

export const crearSaludar = ({ base, ponerAlDiaSkills, proyectosVisibles, instalado, skillsDe, abiertos }) => async ({ ws }) => {
  ponerAlDiaSkills(base());
  const proyectos = await proyectosVisibles(base());
  mandar(ws, { type: 'hello', copilot: { available: instalado() }, skills: skillsDe(base()), sessions: abiertos.lista(), accessProjects: proyectos });
};
