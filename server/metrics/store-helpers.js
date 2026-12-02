export const download = async (rows, signal, onRow) => {
  const stop = new Promise((ok) => signal.addEventListener('abort', () => ok(null), { once: true }));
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
