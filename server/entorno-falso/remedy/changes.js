// Qué ha cambiado en el Remedy falso desde que se cargó (original.json): para
// comprobar que lo que se hace en SIA llega a Remedy. Dominio puro.
// → { incidents: [{ number, fields: [[campo, antes, ahora]] }], worklogs: [values], audit: [values] }
// Last Modified Date y Last Modified By no cuentan: cambian con cualquier cosa.
const BOOKKEEPING = new Set(['Last Modified Date', 'Last Modified By']);
const value = (v) => v ?? null;

export const diffData = (original, data) => {
  const before = new Map(original.incidents.map((i) => [i['Request ID'], i]));
  const incidents = data.incidents.flatMap((i) => {
    const o = before.get(i['Request ID']) || {};
    const fields = [...new Set([...Object.keys(o), ...Object.keys(i)])]
      .filter((f) => !BOOKKEEPING.has(f) && value(o[f]) !== value(i[f]))
      .map((f) => [f, value(o[f]), value(i[f])]);
    return fields.length ? [{ number: i['Incident Number'], fields }] : [];
  });
  const fresh = (list, before, id) => {
    const known = new Set(before.map((x) => x[id]));
    return list.filter((x) => !known.has(x[id]));
  };
  return {
    incidents,
    worklogs: fresh(data.worklogs, original.worklogs, 'Work Log ID'),
    audit: fresh(data.audit, original.audit, 'Request ID'),
  };
};

// El informe para la terminal, por incidencia y por orden
export const report = ({ incidents, worklogs, audit }) => {
  const shown = (v) => (v === null ? '—' : `«${v}»`);
  const lines = [`Incidencias cambiadas: ${incidents.length}`];
  for (const { number, fields } of incidents) {
    lines.push(`  ${number}`, ...fields.map(([f, a, b]) => `    ${f}: ${shown(a)} → ${shown(b)}`));
  }
  lines.push('', `Notas de trabajo nuevas: ${worklogs.length}`);
  for (const w of worklogs) lines.push(`  ${w['Submit Date']} ${w['Incident Number']} ${w['View Access']} · ${w['Work Log Submitter']}: ${w['Detailed Description']}`);
  lines.push('', `Historial nuevo: ${audit.length}`);
  for (const a of audit) lines.push(`  ${a['Create Date']} ${a['Incident Number']} · ${a.User}: ${a.Log}`);
  return lines.join('\n');
};
