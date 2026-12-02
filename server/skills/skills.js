// Las skills (dominio, sin E/S): qué dice el SKILL.md de cada una, qué puede
// publicar o borrar cada persona y qué se le enseña. Las comunes (scope vacío)
// son cosa del dueño; las de proyecto, de quien tiene el token de ese proyecto.

// El frontmatter YAML plano de un SKILL.md (clave: valor por línea; también
// con finales de línea de Windows).
export const parseFrontmatter = (src) => {
  const fm = {};
  const m = String(src ?? '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])((?:(?!\1).)*)\1$/, '$2');
    }
  }
  return fm;
};

// Lo que se guarda y se enseña de una skill a partir de su frontmatter.
export const skillMeta = (id, fm) => ({
  id,
  label: fm.commandLabel || fm.name || id,
  description: fm.commandDescription || fm.description || '',
  category: fm.category || '',
  version: fm.version || '1.0.0',
  enabled: fm.enabled !== 'false',
});

// Ruta de un fichero dentro de una skill: relativa, con nombre, sin salir
// de su carpeta. Con barras de Unix; null si no vale.
export const safeRelPath = (p) => {
  const parts = String(p ?? '').split(/[\\/]+/).filter((x) => x && x !== '.');
  if (!parts.length || parts.some((x) => x === '..') || /^[\\/]/.test(String(p ?? '')) || /^[a-z]:/i.test(parts[0])) return null;
  return parts.join('/');
};

// Las que ve una persona en su copia local: comunes + las de los proyectos
// cuyo token tiene (los mismos tokens que el acceso al conocimiento).
export const visibleIds = (metas, tokens) => {
  const mine = new Set(tokens);
  return new Set(metas.filter((m) => !m.scope || mine.has(m.scope)).map((m) => m.id));
};
