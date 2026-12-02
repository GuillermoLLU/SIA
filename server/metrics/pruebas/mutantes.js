export default [
  { file: '../store-helpers.js', find: 'ok(null)', replace: 'ok({ done: true })', tests: ['./store-helpers.test.js'] },
  { file: '../store-helpers.js', find: 'it.return?.().catch(() => {});', replace: '', tests: ['./store-helpers.test.js'] },
  { file: '../store-helpers.js', find: '.catch(() => {});', replace: ';', tests: ['./store-helpers.test.js'] },
  { file: '../store-helpers.js', find: 'return false;', replace: 'return true;', tests: ['./store-helpers.test.js'] },
  { file: '../store-helpers.js', find: 'if (step.done) return true;', replace: 'if (step.done) return false;', tests: ['./store-helpers.test.js'] },
  { file: '../store-helpers.js', find: 'onRow(step.value);', replace: '', tests: ['./store-helpers.test.js'] },
  { file: '../store.js', find: 'if (!signal.aborted) { t.connect', replace: 'if (signal.aborted) { t.connect', tests: ['./cancelar.test.js'] },
  { file: '../store.js', find: 'if (!signal.aborted) { t.query', replace: 'if (signal.aborted) { t.query', tests: ['./cancelar.test.js'] },
  { file: '../store.js', find: 'signal, onRow))) throw cancelled();', replace: 'signal, onRow))) {}', tests: ['./cancelar.test.js'] },
];
