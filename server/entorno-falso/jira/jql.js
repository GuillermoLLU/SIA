// Lo poco de JQL que entiende el Jira falso (dominio, sin E/S): condiciones unidas con AND y, al final,
// ORDER BY. Cada condición: campo, operador y valor o lista.
//   campos: key (o issuekey), project, status, assignee, priority, issuetype
//   operadores: =, !=, in, not in, ~ (contiene, solo en summary, description y text)
//   valores: con o sin comillas; en una lista, entre paréntesis y separados por comas
// parseJql(texto) → { where: [{ field, op, values }], order: [{ field, desc }] } o lanza { jql: mensaje }.
const FIELDS = { key: 'key', issuekey: 'key', project: 'project', status: 'status', assignee: 'assignee', priority: 'priority', issuetype: 'issuetype', type: 'issuetype', summary: 'summary', description: 'description', text: 'text', created: 'created', updated: 'updated' };
const TEXT = new Set(['summary', 'description', 'text']);

const bad = (message) => Object.assign(new Error(message), { jql: true });

// los trozos: palabras, valores entre comillas, paréntesis, comas y operadores
const tokens = (s) => {
  const out = [];
  const re = /\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|(!=|=|~|\(|\)|,)|([^\s=!~(),"']+))/gy;
  let m;
  while (re.lastIndex < s.length && (m = re.exec(s))) {
    if (m[1] !== undefined || m[2] !== undefined) out.push({ value: (m[1] ?? m[2]).replace(/\\(.)/g, '$1') });
    else if (m[3]) out.push({ sym: m[3] });
    else out.push({ word: m[4] });
  }
  if (s.slice(re.lastIndex).trim()) throw bad(`Error in the JQL Query: unexpected text '${s.slice(re.lastIndex).trim()}'.`);
  return out;
};
const lower = (t) => t?.word?.toLowerCase();
const valueOf = (t) => {
  if (t?.value !== undefined) return t.value;
  if (t?.word !== undefined) return t.word;
  throw bad('Error in the JQL Query: expecting a value.');
};

export const parseJql = (text) => {
  const t = tokens(String(text || ''));
  const where = [], order = [];
  let i = 0;
  while (i < t.length && !(lower(t[i]) === 'order' && lower(t[i + 1]) === 'by')) {
    if (where.length) {
      if (lower(t[i]) !== 'and') throw bad(`Error in the JQL Query: only AND is supported, not '${t[i].word ?? t[i].sym ?? t[i].value}'.`);
      i++;
    }
    const name = valueOf(t[i++]);
    const field = FIELDS[name.toLowerCase()];
    if (!field) throw bad(`Field '${name}' does not exist or you do not have permission to view it.`);
    let op = t[i]?.sym || lower(t[i]);
    if (op === 'not' && lower(t[i + 1]) === 'in') { op = 'not in'; i++; }
    if (!['=', '!=', 'in', 'not in', '~'].includes(op)) throw bad(`Error in the JQL Query: expecting an operator after '${name}'.`);
    if (op === '~' && !TEXT.has(field)) throw bad(`The operator '~' is not supported by the '${name}' field.`);
    if (op !== '~' && TEXT.has(field)) throw bad(`The operator '${op}' is not supported by the '${name}' field.`);
    i++;
    let values;
    if (op === 'in' || op === 'not in') {
      if (t[i]?.sym !== '(') throw bad('Error in the JQL Query: expecting \'(\'.');
      i++;
      values = [];
      while (t[i] && t[i].sym !== ')') {
        values.push(valueOf(t[i++]));
        if (t[i]?.sym === ',') i++;
      }
      if (t[i]?.sym !== ')') throw bad('Error in the JQL Query: expecting \')\'.');
      i++;
    } else values = [valueOf(t[i++])];
    where.push({ field, op, values });
  }
  if (i < t.length) {
    i += 2;
    while (i < t.length) {
      const name = valueOf(t[i++]);
      const field = FIELDS[name.toLowerCase()];
      if (!field) throw bad(`Field '${name}' does not exist or you do not have permission to view it.`);
      const dir = lower(t[i]);
      if (dir === 'asc' || dir === 'desc') i++;
      order.push({ field, desc: dir === 'desc' });
      if (t[i]?.sym === ',') i++;
    }
  }
  return { where, order };
};
