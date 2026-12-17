---
display: "Strict Checks"
---

Since TypeScript 6.0, the [compiler option `strict`](#strict) is enabled by default, turning on TypeScript's core strict type-checking checks automatically.

TypeScript supports a wide spectrum of JavaScript patterns and lets you tune individual strictness checks as needed.

Because of the variety of supported JavaScript, upgrading to a new version of TypeScript can uncover two types of errors:

- Errors which already exist in your codebase, which TypeScript has uncovered because the language has refined its understanding of JavaScript.
- A new suite of errors which tackle a new problem domain.

TypeScript may add a compiler flag for new checks, and individual strict-mode checks can still be configured separately.
