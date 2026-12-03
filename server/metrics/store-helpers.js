export const aborted = (signal) => (signal.aborted ? Promise.resolve(null) : new Promise((ok) => signal.addEventListener('abort', () => ok(null), { once: true })));

export const download = async (rows, signal, onRow) => {
  const stop = aborted(signal);
  const it = rows[Symbol.asyncIterator]();
  for (;;) {
    const step = await Promise.race([it.next(), stop]);
    if (!step) {
      it.return?.().catch(() => {});
      return false;
    }
    if (step.done) return true;
    onRow(step.value);
  }
};

export const upToDate = (previous, version) => previous?.meta.version === version;

export const jiraChanged = (before, after) => before.size !== after.size
  || [...after].some(([key, t]) => ['created', 'resolved', 'status', 'found', 'moves', 'team', 'hops'].some((f) => before.get(key)?.[f] !== t[f]));

export const refreshJira = async ({ repo, jira, sync, previous, recompute, keep }) => {
  if (!jira) return previous;
  const before = repo.jiraTickets();
  const meta = await sync([...before.keys()]);
  return jiraChanged(before, repo.jiraTickets()) ? recompute() : keep({ ...previous, meta: { ...previous.meta, jira: meta } });
};

export const stopped = () => Object.assign(new Error('Cancelado: lo nuevo ya está guardado y entrará en el informe en la siguiente actualización.'), { status: 409, cancelled: true });
