---
display: "Use Define For Class Fields"
oneline: "Emit ECMAScript-standard-compliant class fields."
---

This flag controls whether class fields are emitted using standard ECMAScript `[[Define]]` semantics or TypeScript's legacy `[[Set]]` semantics. TypeScript introduced class fields before they were standardized in TC39, and the standardized specification has different runtime behavior with the same syntax.

When enabled (the default for `ES2022` and above, including `ESNext`), TypeScript emits standard ECMAScript class field semantics.

You can read more about the transition in [the 3.7 release notes](/docs/handbook/release-notes/typescript-3-7.html#the-usedefineforclassfields-flag-and-the-declare-property-modifier).
