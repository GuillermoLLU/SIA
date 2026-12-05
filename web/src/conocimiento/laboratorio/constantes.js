import { svg } from '../../ui/html.js';

export const ICONO_SKILLS = svg('<path d="M10 2v6.5L4.8 17a3 3 0 0 0 2.6 4.5h9.2a3 3 0 0 0 2.6-4.5L14 8.5V2"/><path d="M8.5 2h7"/><path d="M7 15h10"/>', { width: 1.5, size: 38 });
const ICONO_CANDADO = svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', { width: 1.6, size: 34 });
export const SIN_ACCESO = `
      <div class="lab-locked" data-marca="sin-laboratorio">
        ${ICONO_CANDADO}
        <h3>Sin acceso al Laboratorio</h3>
        <p>
          El Laboratorio permite crear, editar y publicar skills para todo el
          equipo. Pide a quien gestiona Personas que te dé esa vista.
        </p>
      </div>`;
export const NUEVA = '<span class="plus">+</span><span>Nueva skill</span>';
export const SIN_SKILLS = 'No tienes aún ninguna skill definida.';
export const EN_CURSO = 'Trabajo en curso, aún sin publicar.';
export const CLAVE_DE_LA_COPIA = 'sia-lab-cache';
export const SIN_COPIA = { skills: [], drafts: [] };
export const ACTUALIZANDO = 'actualizando skills…';
export const ACTUALIZADO = 'catálogo actualizado ✓';
export const SIN_CONEXION = 'sin conexión — mostrando la última copia';
export const DURA_EL_AVISO_MS = 2500;
export const SKILL_MD = 'SKILL.md';
export const FORMA_DEL_ID = /^[a-z0-9][a-z0-9_-]{1,63}$/;
export const COMUN = 'Común';
export const COMUN_PARA_TODOS = 'Común (todos)';
export const SIN_GUARDAR = 'cambios sin guardar';
export const SOLO_LECTURA = 'común · solo lectura (la edita quien tiene Administración)';
export const FALTA_EL_ID = 'Escribe un identificador para la skill.';
export const FALTA_LA_RUTA = 'Escribe la ruta del fichero.';
export const ID_NO_VALIDO = 'Usa solo letras, números y guiones (p. ej. <code>knowledge-faq</code>).';
