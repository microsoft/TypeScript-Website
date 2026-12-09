# TypeScript community metadata

This package generates meetup metadata for the TypeScript website.

## Update meetup data

Edit the `meetups` list in [`scripts/meetups.js`](scripts/meetups.js). After
installing the workspace dependencies, run the following from the repository
root:

```sh
pnpm --filter community-meta build
```

The [generator](scripts/generateRichMeetupData.js) reads the local list and
writes `generated/meetups.json`. Update the source list rather than editing
the generated file.

For TypeScript Playground examples, see the
[Playground examples guide](../playground-examples/README.md).
