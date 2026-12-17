// @ts-check
// Data-dump all the TSConfig options

/** Run with:
     pnpm run --filter=tsconfig-reference generate:json:tsconfig
*/

console.log("TSConfig Ref: JSON for TSConfig");

import { writeFileSync } from "fs";
import prettier from "prettier";
import {
  CategoryInfo,
  CompilerOptionJSON,
  extractSchemaDefault,
  extractSchemaDescription,
  extractSchemaEnum,
  extractSchemaType,
  isRemovedSchemaOption,
  loadTSConfigSchema,
  parseTscAllOutput,
} from "../types.js";
import {
  categoriesByName,
  denyList,
  relatedTo,
  deprecated,
  internal,
  defaultsForOptions,
  recommended,
  allowedValues,
  configToRelease,
  rootOptNames,
} from "../tsconfigRules.js";

const toJSONString = (obj: any) =>
  prettier.format(JSON.stringify(obj, null, "  "), { filepath: "thing.json" });
const writeJSON = (name: string, obj: any) =>
  writeFileSync(
    new URL(`../../data/${name}`, import.meta.url),
    toJSONString(obj)
  );
const writeString = (name: string, text: string) =>
  writeFileSync(
    new URL(`../../data/${name}`, import.meta.url),
    prettier.format(text, { filepath: name })
  );

export type { CompilerOptionJSON };

const schema = loadTSConfigSchema();
const tscAll = parseTscAllOutput();
const cliCategoryByName = new Map(
  tscAll.filter((o) => !o.isBuildOption).map((o) => [o.name, o.category])
);

const categories = new Map<number, CategoryInfo>();
categories.set(0, categoriesByName["Project File Management"]);

const topLevelTSConfigOptions: CompilerOptionJSON[] = rootOptNames.map((name) => {
  const prop = schema.properties[name];
  const description = prop ? extractSchemaDescription(prop) : undefined;
  return {
    name,
    type: prop ? extractSchemaType(prop) : "string",
    categoryCode: 0,
    ...(description ? { description: { message: description } } : {}),
    hostObj: "top_level",
  };
});

const compilerOptionEntries: CompilerOptionJSON[] = Object.entries(
  schema.definitions.compilerOptions.properties
)
  .filter(([name]) => !denyList.includes(name))
  .map(([name, prop]) => {
    const schemaType = extractSchemaType(prop);
    const enumValues = extractSchemaEnum(prop);
    const type: string | Record<string, string> =
      enumValues && schemaType !== "list"
        ? Object.fromEntries(enumValues.map((v) => [v, v]))
        : schemaType;

    const description = extractSchemaDescription(prop);
    const cliCategory = cliCategoryByName.get(name);
    let categoryInfo: CategoryInfo | undefined;
    if (cliCategory) {
      categoryInfo = categoriesByName[cliCategory];
      if (!categoryInfo) {
        throw new Error(`Unknown category '${cliCategory}' for compiler option '${name}'`);
      }
    } else if (isRemovedSchemaOption(prop)) {
      categoryInfo = categoriesByName["Backwards Compatibility"];
    } else if (description) {
      throw new Error(`Could not determine category for compiler option '${name}'`);
    }

    if (categoryInfo) {
      categories.set(categoryInfo.code, categoryInfo);
    }

    return {
      name,
      type,
      ...(description ? { description: { message: description } } : {}),
      ...(categoryInfo ? { categoryCode: categoryInfo.code } : {}),
      hostObj: "compilerOptions",
    };
  });

const typeAcquisitionEntries: CompilerOptionJSON[] = Object.entries(
  schema.definitions.typeAcquisition.properties
).map(([name, prop]) => {
  const description = extractSchemaDescription(prop);
  return {
    name,
    type: extractSchemaType(prop),
    ...(description ? { description: { message: description } } : {}),
    hostObj: "typeAcquisition",
  };
});

const allOptions = [
  ...topLevelTSConfigOptions,
  ...compilerOptionEntries,
  ...typeAcquisitionEntries,
].sort((l, r) => l.name.localeCompare(r.name));

allOptions.forEach((option) => {
  const name = option.name;

  const relatedMetadata = relatedTo.find((a) => a[0] == name);
  if (relatedMetadata) {
    option.related = relatedMetadata[1];
  }

  if (deprecated.includes(name)) {
    option.deprecated = "Deprecated";
  }

  if (internal.includes(name)) {
    option.internal = true;
  }

  if (recommended.includes(name)) {
    option.recommended = true;
  }

  if (name in allowedValues && allowedValues[name] !== undefined) {
    option.allowedValues = allowedValues[name];
  }

  if (name in configToRelease) {
    option.releaseVersion = configToRelease[name];
  }

  if (name in defaultsForOptions && defaultsForOptions[name] !== undefined) {
    const defaultValue = defaultsForOptions[name];
    option.defaultValue = Array.isArray(defaultValue) ? defaultValue.join(" ") : defaultValue;
  } else if (option.hostObj === "top_level") {
    const prop = schema.properties[name];
    const schemaDefault = prop ? extractSchemaDefault(prop) : undefined;
    if (schemaDefault !== undefined) option.defaultValue = schemaDefault;
  }
});

writeJSON("tsconfigOpts.json", allOptions);

const typeNames = Array.from(
  new Set([
    ...allOptions.map((o) => o.name),
    ...tscAll.map((o) => o.name),
  ])
).sort();

writeString(
  "_types.ts",
  `// __auto-generated__ \n\n export type CompilerOptionName = '${typeNames.join("' | '")}'`
);

const categoryMap: Record<string, CategoryInfo> = {};
for (const [code, info] of [...categories.entries()].sort((a, b) => a[0] - b[0])) {
  categoryMap[String(code)] = info;
}

writeJSON("tsconfigCategories.json", categoryMap);

