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
