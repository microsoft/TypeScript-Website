---
display: "Explain Files"
oneline: "Print files read during the compilation including why it was included."
---

Print names of files which TypeScript sees as a part of your project and the reason they are part of the compilation.

For example, with this project of just a single `index.ts` file

```sh
example
├── index.ts
├── package.json
└── tsconfig.json
```

Using a `tsconfig.json` which has `explainFiles` set to true:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "explainFiles": true
  }
}
```

Running TypeScript against this folder would have output like this:

```
❯ tsc
node_modules/typescript/lib/lib.es2022.full.d.ts
  Default library for target 'es2022'
node_modules/typescript/lib/lib.es2022.d.ts
  Library referenced via 'es2022' from file 'node_modules/typescript/lib/lib.es2022.full.d.ts'
...
node_modules/typescript/lib/lib.dom.d.ts
  Library referenced via 'dom' from file 'node_modules/typescript/lib/lib.es2022.full.d.ts'
index.ts
  Matched by default include pattern '**/*'
```

The output above show:

- The initial lib.d.ts lookup based on [`target`](#target), and the chain of `.d.ts` files which are referenced
- The `index.ts` file located via the default pattern of [`include`](#include)

This option is intended for debugging how a file has become a part of your compile.
