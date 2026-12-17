export const miembrosDe = (id, familia) => (familia ? [familia.parent.id, ...familia.children.map((hija) => hija.id)] : [id]);
