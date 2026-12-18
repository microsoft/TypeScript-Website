---
display: "Module Resolution"
oneline: "Specify how TypeScript looks up a file from a given module specifier."
---

Specify the module resolution strategy:

- `'node16'` or `'nodenext'` for modern versions of Node.js. Node.js v12 and later supports both ECMAScript imports and CommonJS `require`, which resolve using different algorithms. These `moduleResolution` values, when combined with the corresponding [`module`](#module) values, pick the right algorithm for each resolution based on whether Node.js will see an `import` or `require` in the output JavaScript code.
- `'bundler'` for use with bundlers. Like `node16` and `nodenext`, this mode supports package.json `"imports"` and `"exports"`, but unlike the Node.js resolution modes, `bundler` never requires file extensions on relative paths in imports.
- `'node10'` (previously called `'node'`, TypeScript 6.0 and below) was used for Node.js versions older than v10, which only support CommonJS `require`. It was deprecated in TypeScript 6.0 and removed in TypeScript 7.0.
- `'classic'` (TypeScript 6.0 and below) was used in TypeScript before the release of 1.6. It was deprecated in TypeScript 6.0 and removed in TypeScript 7.0.

`node10` and `classic` are deprecated in TypeScript 6.0 and will stop working in 7.0. Set `ignoreDeprecations: "6.0"` to keep using them for now.

There are reference pages explaining the [theory behind TypeScript’s module resolution](https://www.typescriptlang.org/docs/handbook/modules/theory.html#module-resolution) and the [details of each option](/docs/handbook/modules/reference.html#the-moduleresolution-compiler-option).
