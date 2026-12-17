import { execFileSync } from "child_process";
import { readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";

export interface JSONSchemaProperty {
  type?: string | string[];
  description?: string;
  markdownDescription?: string;
  default?: string | number | boolean;
  deprecated?: boolean;
  deprecationMessage?: string;
  enum?: string[];
  enumDescriptions?: string[];
  pattern?: string;
  items?: JSONSchemaProperty;
  anyOf?: JSONSchemaProperty[];
  allOf?: JSONSchemaProperty[];
  properties?: Record<string, JSONSchemaProperty>;
}

export interface TSConfigSchema {
  properties: Record<string, JSONSchemaProperty>;
  definitions: {
    compilerOptions: {
      properties: Record<string, JSONSchemaProperty>;
    };
    typeAcquisition: {
      properties: Record<string, JSONSchemaProperty>;
    };
  };
}

export interface CategoryInfo {
  code: number;
  key: string;
  message: string;
}

export interface CompilerOptionJSON {
  name: string;
  type: string | Record<string, string>;
  description?: { message: string };
  isTSConfigOnly?: boolean;
  isCommandLineOnly?: boolean;
  releaseVersion?: string;
  allowedValues?: string[];
  categoryCode?: number;
  related?: string[];
  deprecated?: string;
  internal?: true;
  recommended?: true;
  defaultValue?: string;
  hostObj: string;
}

export interface ParsedCLIOption {
  name: string;
  description?: string;
  type?: string;
  allowedValues?: string[];
  defaultValue?: string;
  category: string;
  isBuildOption: boolean;
}

const require = createRequire(import.meta.url);

let cachedSchema: TSConfigSchema | undefined;
export function loadTSConfigSchema(): TSConfigSchema {
  if (!cachedSchema) {
    const schemaPath = require.resolve("typescript-for-docs/schemas/tsconfig.schema.json");
    cachedSchema = JSON.parse(readFileSync(schemaPath, "utf8")) as TSConfigSchema;
  }
  return cachedSchema;
}

let cachedTscAll: ParsedCLIOption[] | undefined;
export function parseTscAllOutput(): ParsedCLIOption[] {
  if (cachedTscAll) return cachedTscAll;

  const pkgPath = require.resolve("typescript-for-docs/package.json");
  const tscBin = join(dirname(pkgPath), "bin", "tsc");
  const output = execFileSync(process.execPath, [tscBin, "--all"], { encoding: "utf8" });

  const results: ParsedCLIOption[] = [];
  const seen = new Set<string>();
  let currentCategory = "";
  let inBuildOptions = false;

  const lines = output.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("### ")) {
      currentCategory = line.slice(4).trim();
      inBuildOptions = false;
      i++;
      continue;
    }
    if (line.trim() === "BUILD OPTIONS") {
      currentCategory = "Build Options";
      inBuildOptions = true;
      i++;
      continue;
    }
    if (line.startsWith("--")) {
      const name = line.slice(2).split(",")[0].trim();
      i++;
      const blockLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        blockLines.push(lines[i]);
        i++;
      }
      if (seen.has(name)) continue;
      seen.add(name);

      let type: string | undefined;
      let allowedValues: string[] | undefined;
      let defaultValue: string | undefined;
      const descLines: string[] = [];

      for (const bl of blockLines) {
        if (bl.startsWith("type: ")) {
          type = bl.slice("type: ".length).trim();
        } else if (bl.startsWith("one of: ")) {
          allowedValues = bl
            .slice("one of: ".length)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (bl.startsWith("one or more: ")) {
          type = "list";
          allowedValues = bl
            .slice("one or more: ".length)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (bl.startsWith("default: ")) {
          defaultValue = bl.slice("default: ".length).trim();
        } else {
          descLines.push(bl);
        }
      }

      results.push({
        name,
        description: descLines.length ? descLines.join(" ") : undefined,
        type,
        allowedValues,
        defaultValue,
        category: currentCategory,
        isBuildOption: inBuildOptions,
      });
      continue;
    }
    i++;
  }

  cachedTscAll = results;
  return results;
}

function unwrapNullable(prop: JSONSchemaProperty): JSONSchemaProperty {
  if (prop.anyOf) {
    const nonNull = prop.anyOf.find((s) => s.type !== "null");
    if (nonNull) return nonNull;
  }
  return prop;
}

export function extractSchemaType(prop: JSONSchemaProperty): string {
  const inner = unwrapNullable(prop);
  if (inner.type === "array") return "list";
  if (typeof inner.type === "string") return inner.type;
  if (inner.anyOf?.some((s) => s.type === "array")) return "list";
  if (inner.anyOf?.some((s) => s.type === "string")) return "string";
  return "object";
}

export function extractSchemaEnum(prop: JSONSchemaProperty): string[] | undefined {
  const inner = unwrapNullable(prop);
  const target = inner.type === "array" && inner.items ? inner.items : inner;
  const enumContainer =
    target.enum ? target : target.anyOf?.find((s) => Array.isArray(s.enum));
  if (!enumContainer?.enum) return undefined;

  const descriptions = enumContainer.enumDescriptions;
  if (descriptions) {
    const nonDeprecated = enumContainer.enum.filter(
      (_, idx) => descriptions[idx] !== "Deprecated."
    );
    if (nonDeprecated.length > 0) return nonDeprecated;
  }
  return enumContainer.enum;
}

export function extractSchemaDefault(prop: JSONSchemaProperty): string | undefined {
  if (prop.default !== undefined) return String(prop.default);
  const match = prop.description?.match(/\n\nDefault: (.*)$/s);
  if (match) return match[1].trim();
  return undefined;
}

export function extractSchemaDescription(prop: JSONSchemaProperty): string | undefined {
  if (!prop.description) return undefined;
  return prop.description.replace(/\n\nDefault: .*$/s, "").trim();
}

export function isRemovedSchemaOption(prop: JSONSchemaProperty): boolean {
  return Boolean(
    prop.deprecated && prop.deprecationMessage?.includes("removed from TypeScript")
  );
}

