---
display: "TS Build Info File"
oneline: "The file to store `.tsbuildinfo` incremental build information in."
---

This setting lets you specify a file for storing incremental compilation information for [`incremental`](#incremental) and [`composite`](#composite) projects, enabling faster
rebuilds of larger TypeScript codebases. You can read more about project references [in the handbook](/docs/handbook/project-references.html).

By default, TypeScript places the `.tsbuildinfo` file next to the config file or output directory:

- If `rootDir` and `outDir` are set, then the file is `<outDir>/<relative path to config from rootDir>/<config name>.tsbuildinfo`
  For example, if `rootDir` is `src`, `outDir` is `dest`, and the config is
  `./tsconfig.json`, then the default is `./tsconfig.tsbuildinfo`
  as the relative path from `src/` to `./tsconfig.json` is `../`.
- If `outDir` is set, then the default is `<outDir>/<config name>.tsbuildinfo`
- Otherwise, the default is `<config name>.tsbuildinfo`
