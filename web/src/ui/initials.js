// Las iniciales de alguien para su avatar: las de sus dos primeras palabras
// (también separadas por puntos, como los usuarios «robot.siglo»), en
// mayúsculas; sin nombre, un interrogante. Lo usan Personas y las Notas de una issue.
export const initials = (name) => String(name ?? '').split(/[\s.]/).filter(Boolean).slice(0, 2).map((w) => [...new Intl.Segmenter().segment(w)][0].segment.toUpperCase()).join('') || '?';
