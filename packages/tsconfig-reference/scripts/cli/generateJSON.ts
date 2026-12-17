// @ts-check
// Data-dump all the CLI options

/** Run with:
     pnpm run --filter=tsconfig-reference generate:json:cli
*/
console.log("TSConfig Ref: JSON for CLI Opts");

import { writeFileSync, readFileSync } from "fs";
import { join } from "path";
import prettier from "prettier";
import {
  CompilerOptionJSON,
  extractSchemaEnum,
  extractSchemaType,
  loadTSConfigSchema,
  parseTscAllOutput,
} from "../types.js";
import {
  deprecated,
  internal,
  defaultsForOptions,
  allowedValues,
  configToRelease,
} from "../tsconfigRules.js";

const toJSONString = (obj: any) =>
  prettier.format(JSON.stringify(obj, null, "  "), { filepath: "thing.json" });
const writeJSON = (name: string, obj: any) =>
  writeFileSync(new URL(`../../data/${name}`, import.meta.url), toJSONString(obj));

export type { CompilerOptionJSON };

const schema = loadTSConfigSchema();
const tsconfigOpts: CompilerOptionJSON[] = JSON.parse(
  readFileSync(join("data", "tsconfigOpts.json"), "utf8")
);
const tsconfigOptNames = new Set(tsconfigOpts.map((o) => o.name));
const typeAcquisitionNames = new Set(Object.keys(schema.definitions.typeAcquisition.properties));

// `tsc --all` omits `type:` lines for CLI-only and build options; record non-boolean ones here.
const cliOptionTypes: Record<string, string> = {
  builders: "number",
  checkers: "number",
  locale: "string",
  pprofDir: "string",
  project: "string",
};

const tscAll = parseTscAllOutput();
const allOptions: CompilerOptionJSON[] = tscAll
  .filter((o) => o.description)
  .sort((l, r) => l.name.localeCompare(r.name))
  .map((parsed) => {
    const name = parsed.name;
    const schemaProp = schema.definitions.compilerOptions.properties[name];
    const enumValues = schemaProp ? extractSchemaEnum(schemaProp) : parsed.allowedValues;
    const rawType = schemaProp
      ? extractSchemaType(schemaProp)
      : cliOptionTypes[name] || parsed.type || (enumValues ? "string" : "boolean");
    const type: string | Record<string, string> =
      enumValues && rawType !== "list"
        ? Object.fromEntries(enumValues.map((v) => [v, v]))
        : rawType;

    const option: CompilerOptionJSON = {
      name,
      type,
      description: { message: parsed.description! },
      isTSConfigOnly: tsconfigOptNames.has(name) || typeAcquisitionNames.has(name),
      hostObj: parsed.isBuildOption ? "build" : "compilerOptions",
    };

    if (deprecated.includes(name)) {
      option.deprecated = "Deprecated";
    }

    if (internal.includes(name)) {
      option.internal = true;
    }

    if (name in allowedValues && allowedValues[name] !== undefined) {
      option.allowedValues = allowedValues[name];
    } else if (enumValues && name !== "lib") {
      option.allowedValues = enumValues;
    }

    if (name in configToRelease) {
      option.releaseVersion = configToRelease[name];
    }

    if (name in defaultsForOptions && defaultsForOptions[name] !== undefined) {
      const defaultValue = defaultsForOptions[name];
      option.defaultValue = Array.isArray(defaultValue) ? defaultValue.join(" ") : defaultValue;
    } else if (parsed.defaultValue && parsed.defaultValue !== "undefined") {
      option.defaultValue = parsed.defaultValue;
    }

    return option;
  });

const buildOptNames = new Set([
  "build",
  ...tscAll.filter((o) => o.isBuildOption).map((o) => o.name),
]);

const strippedOpts = allOptions.filter((opt) => !buildOptNames.has(opt.name));

writeJSON("cliOpts.json", {
  cli: strippedOpts.filter((opt) => !opt.isTSConfigOnly),
  build: allOptions.filter((opt) => buildOptNames.has(opt.name)),
  options: strippedOpts.filter((opt) => opt.isTSConfigOnly),
});

