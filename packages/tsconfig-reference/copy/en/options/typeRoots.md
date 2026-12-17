---
display: "Type Roots"
oneline: "Specify multiple folders that act like `./node_modules/@types`."
---

Specifies the folders that TypeScript searches when resolving global `@types` packages listed in [`types`](#types) (by default, `node_modules/@types` in enclosing folders).
In TypeScript 5.9 and below, all _visible_ `@types` packages were included automatically when `types` was not set; since TypeScript 6.0, `types` defaults to `[]`, so global `@types` packages are only included when listed in [`types`](#types).

If `typeRoots` is specified, _only_ folders under `typeRoots` will be searched instead of `node_modules/@types`. For example:

```json tsconfig
{
  "compilerOptions": {
    "typeRoots": ["./typings", "./vendor/types"]
  }
}
```

This config file will look for type packages under `./typings` and `./vendor/types`, and ignore `./node_modules/@types`.
All paths are relative to the `tsconfig.json`.
