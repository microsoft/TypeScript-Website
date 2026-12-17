---
display: "Source Map"
oneline: "Create source map files for emitted JavaScript files."
---

Enables the generation of [sourcemap files](https://developer.mozilla.org/docs/Tools/Debugger/How_to/Use_a_source_map).
These files allow debuggers and other tools to display the original TypeScript source code when actually working with the emitted JavaScript files.
Source map files are emitted as `.js.map` (or `.jsx.map`) files next to the corresponding `.js` output file.

The `.js` files will in turn contain a sourcemap comment to indicate where the files are to external tools, for example:

```ts
// helloWorld.ts
export const helloWorld = "hi";
```

Compiling with `sourceMap` set to `true` creates the following JavaScript file:

```js
// helloWorld.js
export const helloWorld = "hi";
//# sourceMappingURL=helloWorld.js.map
```

And this also generates this json map:

```json
// helloWorld.js.map
{
  "version": 3,
  "file": "helloWorld.js",
  "sourceRoot": "",
  "sources": ["helloWorld.ts"],
  "names": [],
  "mappings": "AAAA,MAAM,CAAC,MAAM,UAAU,GAAG,IAAI,CAAC"
}
```
