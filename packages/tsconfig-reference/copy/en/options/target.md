---
display: "Target"
oneline: "Set the JavaScript language version for emitted JavaScript and include compatible library declarations."
---

By default, TypeScript targets the latest stable ECMAScript version (`es2026` in TypeScript 7.1).
You can set a lower target if your code is deployed to older environments, or `ESNext` for the latest proposed features.

The `target` setting changes which JS features are downleveled and which are left intact.
For example, nullish coalescing (`a ?? b`) or optional chaining (`a?.b`) will be downleveled when targeting ECMAScript versions older than `ES2020`.
As of TypeScript 7.0, `ES3` and `ES5` targets are no longer supported (`ES2015`/`ES6` is the lowest supported target).

`ES3` has been removed in TypeScript 6.0, and `ES5` is deprecated. Setting either one is an error unless you add `"ignoreDeprecations": "6.0"`.

Changing `target` also changes the default value of [`lib`](#lib).
You may "mix and match" `target` and `lib` settings as desired, but you could just set `target` for convenience.

For developer platforms like Node there are baselines for the `target`, depending on the type of platform and its version. You can find a set of community organized TSConfigs at [tsconfig/bases](https://github.com/tsconfig/bases#centralized-recommendations-for-tsconfig-bases), which has configurations for common platforms and their versions.

The special `ESNext` value refers to the highest version your version of TypeScript supports.
This setting should be used with caution, since it doesn't mean the same thing between different TypeScript versions and can make upgrades less predictable.
