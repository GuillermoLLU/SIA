export default [
  { file: '../build-id.js', find: "dev ? `${version}-dev` : version", replace: 'version', tests: ['./build-id.test.js'] },
  { file: '../build-id.js', find: "dev ? `${version}-dev` : version", replace: "dev ? version : `${version}-dev`", tests: ['./build-id.test.js'] },
  { file: '../build-id.js', find: '`${version}-dev`', replace: '`${version}dev`', tests: ['./build-id.test.js'] },
];
