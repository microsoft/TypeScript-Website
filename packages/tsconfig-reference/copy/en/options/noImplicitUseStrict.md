---
display: "No Implicit Use Strict"
oneline: "Disable adding 'use strict' directives in emitted JavaScript files."
---

This option has been removed. Setting it produces a compiler error, so remove it from your configuration.

You shouldn't need this. By default, when emitting a module file to a non-ES6 target, TypeScript emits a `"use strict";` prologue at the top of the file.
This setting disables the prologue.
