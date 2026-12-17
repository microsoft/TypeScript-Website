---
display: "Strict"
oneline: "Enable all strict type-checking options."
---

The `strict` flag enables a wide range of type checking behavior that results in stronger guarantees of program correctness.
Since TypeScript 6.0, `strict` is enabled by default.
When enabled, it turns on all of the _strict mode family_ options, which are outlined below.
You can turn off individual strict mode family checks, or set `"strict": false`, as needed.

Future versions of TypeScript may introduce additional stricter checking under this flag, so upgrades of TypeScript might result in new type errors in your program.
When appropriate and possible, a corresponding flag will be added to disable that behavior.
