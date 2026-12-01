export default [
  { file: '../print-vars-helpers.js', find: 'current.dark ? toggledTheme(current.id) : current', replace: 'current', tests: ['./print-vars-helpers.test.js'] },
  { file: '../print-vars-helpers.js', find: ".join('; ')", replace: ".join(';')", tests: ['./print-vars-helpers.test.js'] },
  { file: '../print-vars-helpers.js', find: '`${k}: ${v}`', replace: '`${k}:${v}`', tests: ['./print-vars-helpers.test.js'] },
];
