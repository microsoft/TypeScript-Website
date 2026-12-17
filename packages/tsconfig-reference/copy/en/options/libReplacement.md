---
display: "Lib Replacement"
oneline: "Enable substitution of default `lib` files with custom ones."
---

TypeScript 4.5 introduced the possibility of substituting the default `lib` files with custom ones.
All built-in library files would first try to be resolved from packages named `@typescript/lib-*`.
For example, you could lock your `dom` libraries onto a specific version of [the `@types/web` package](https://www.npmjs.com/package/@types/web?activeTab=readme) with the following `package.json`:

```json
{
    "devDependencies": {
       "@typescript/lib-dom": "npm:@types/web@0.0.199"
     }
}
```

When installed, a package called `@typescript/lib-dom` should exist, and TypeScript would always look there when searching for `lib.dom.d.ts`.

The `--libReplacement` flag controls whether TypeScript performs these `@typescript/lib-*` package lookups.
As of TypeScript 6.0, `--libReplacement` defaults to `false`. If you rely on `@typescript/lib-*` replacement packages, explicitly enable it with `"libReplacement": true`.