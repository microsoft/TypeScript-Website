## How to update the TypeScript site for a new version

We'll use 3.9.0 as the example. Note this looks long because there's a lot of explanations, assuming everything compiles then it'll probably take about 15-30m.

### Beta

##### Site

The website uses one version of TypeScript which you can find in the root `package.json` inside the `overrides` field. It's always a specific version, so change the version to:

```json
  "pnpm": {
    "overrides": {
      "typescript": "3.9.0",
    }
  }
```

Then run `pnpm install`.

That will update all of the site to use 3.9.0 for building. Run `pnpm build` to see if any of the website's code broke.

Then empty the twoslash cache: `rm node_modules/.cache/twoslash`.

##### New Handbook Docs

You might have a new reference doc to add, they live in [`packages/documentation/copy`](https://github.com/microsoft/TypeScript-website/blob/v2/packages/documentation/copy). You can ignore languages other than `en`. The folder structure is only for your reference and has no bearing on the site navigation. Each markdown document needs a header like:

```md
---
title: Basic Types
layout: docs
permalink: /docs/handbook/basic-types.html
oneline: "Step one in learning TypeScript: The basic types."
---
```

Or the site will fail the build. Once that file is ready, add it to the sidebar via the file [`packages/documentation/scripts/generateDocsNavigationPerLanguage.js`](https://github.com/microsoft/TypeScript-website/blob/v2/packages/documentation/scripts/generateDocsNavigationPerLanguage.js).

##### TSConfig Reference

Update `typescript-for-docs` in `packages/tsconfig-reference/package.json` to the new TypeScript version and run `pnpm run --filter=tsconfig-reference build`. It will fail incrementally with each missing compiler flag doc.

For each new flag:

- Add a markdown file for the new compiler flags. The build will crash and give you a command to run which will set that up.

- Update [tsconfigRules.ts](https://github.com/microsoft/TypeScript-website/blob/v2/packages/tsconfig-reference/scripts/tsconfigRules.ts) - with things like:

  - Linking related options
  - Add a new section to `releaseToConfigsMap` for your version

#### Playground

The tag should be automatically generated on a [daily basis](https://github.com/microsoft/TypeScript-Make-Monaco-Builds/actions/workflows/nightly_check_prod_deploys.yml) - so you shouldn't have to do anything

##### Tests

Run `pnpm test`.

Tests can fail between TS builds, for example snapshot tests in packages which have compiler errors or LSP responses in them.
Run `pnpm build; pnpm update-test-snapshots` to try auto-update all snapshots, otherwise use `pnpm run --filter=[package_name] test -u` for 1 package.

### RC

Unless something drastic has change, you shouldn't need to do anything. You could run through the playground section for the RC and update the dropdown to be the RC.

### Release

#### Release Notes

Grab the markdown from the [blog posts repo](https://github.com/microsoft/TypeScript-blog-posts), create a file like: `packages/documentation/copy/en/release-notes/TypeScript 3.9.md`

Grab the header info from a previous release notes, and add it to your new version:

```md
---
title: TypeScript 3.9
layout: docs
permalink: /docs/handbook/release-notes/typescript-3-9.html
oneline: TypeScript 3.9 Release Notes
---
```

You can add twoslash to the code samples if you want.
