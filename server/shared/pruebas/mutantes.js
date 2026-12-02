export default [
  { file: '../ports.js', find: "dev ? `${version}-dev` : version", replace: 'version', tests: ['./ports.test.js'] },
  { file: '../ports.js', find: "dev ? `${version}-dev` : version", replace: "dev ? version : `${version}-dev`", tests: ['./ports.test.js'] },
  { file: '../ports.js', find: '`${version}-dev`', replace: '`${version}dev`', tests: ['./ports.test.js'] },
];
