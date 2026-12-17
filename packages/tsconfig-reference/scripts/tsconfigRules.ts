import { CompilerOptionName } from "../data/_types";
import remark from "remark";
// @ts-ignore - no types available
import remarkHTML from "remark-html";
import {
  CategoryInfo,
  extractSchemaDefault,
  extractSchemaEnum,
  loadTSConfigSchema,
  parseTscAllOutput,
} from "./types.js";

const schema = loadTSConfigSchema();
const tscAllOptions = parseTscAllOutput();

export const categoriesByName: Record<string, CategoryInfo> = {
  "Project File Management": {
    code: 0,
    key: "Project_Files_0",
    message: "Project File Management",
  },
  "Command-line Options": {
    code: 6171,
    key: "Command_line_Options_6171",
    message: "Command-line Options",
  },
  Modules: {
    code: 6244,
    key: "Modules_6244",
    message: "Modules",
  },
  Emit: {
    code: 6246,
    key: "Emit_6246",
    message: "Emit",
  },
  "JavaScript Support": {
    code: 6247,
    key: "JavaScript_Support_6247",
    message: "JavaScript Support",
  },
  "Type Checking": {
    code: 6248,
    key: "Type_Checking_6248",
    message: "Type Checking",
  },
  "Editor Support": {
    code: 6249,
    key: "Editor_Support_6249",
    message: "Editor Support",
  },
  "Watch and Build Modes": {
    code: 6250,
    key: "Watch_and_Build_Modes_6250",
    message: "Watch and Build Modes",
  },
  "Compiler Diagnostics": {
    code: 6251,
    key: "Compiler_Diagnostics_6251",
    message: "Compiler Diagnostics",
  },
  "Interop Constraints": {
    code: 6252,
    key: "Interop_Constraints_6252",
    message: "Interop Constraints",
  },
  "Backwards Compatibility": {
    code: 6253,
    key: "Backwards_Compatibility_6253",
    message: "Backwards Compatibility",
  },
  "Language and Environment": {
    code: 6254,
    key: "Language_and_Environment_6254",
    message: "Language and Environment",
  },
  Projects: {
    code: 6255,
    key: "Projects_6255",
    message: "Projects",
  },
  "Output Formatting": {
    code: 6256,
    key: "Output_Formatting_6256",
    message: "Output Formatting",
  },
  Completeness: {
    code: 6257,
    key: "Completeness_6257",
    message: "Completeness",
  },
};

/** Options which should never show on the references, basically anything that's for the CLI not the TSConfig */
export const denyList: string[] = [
  "help",
  "init",
  "all",
  "watch",
  "version",
  "build",
  "project",
  "locale",
  "clean",
  "dry",
];

/** Options marked deprecated or removed in the published TSConfig schema */
export const deprecated: string[] = Object.entries(
  schema.definitions.compilerOptions.properties
)
  .filter(([, prop]) => prop.deprecated)
  .map(([name]) => name);

/** Things which people really shouldn't use, but need to document  */
export const internal: string[] = ["preserveWatchOutput", "stripInternal"];

export const typeAcquisitionCompilerOptNames: string[] = Object.keys(
  schema.definitions.typeAcquisition.properties
);

export const buildOptionCompilerOptNames: string[] = tscAllOptions
  .filter((o) => o.isBuildOption)
  .map((o) => o.name);

export const rootOptNames = [
  "files",
  "extends",
  "include",
  "exclude",
  "references",
  "contentMappers",
];

/** You should use this! */
export const recommended = [
  "strict",
  "alwaysStrict",
  "strictNullChecks",
  "strictBindCallApply",
  "strictBuiltinIteratorReturn",
  "strictFunctionTypes",
  "strictPropertyInitialization",
  "noImplicitAny",
  "noImplicitThis",
  "useUnknownInCatchVariables",
  "esModuleInterop",
  "skipLibCheck",
  "forceConsistentCasingInFileNames",
  "exactOptionalPropertyTypes",
];

type RootProperties =
  | "files"
  | "extends"
  | "include"
  | "exclude"
  | "references"
  | "contentMappers";
type AnOption = RootProperties | CompilerOptionName | string;

/** Allows linking between options */
export const relatedTo: [AnOption, AnOption[]][] = [
  [
    "strict",
    [
      "alwaysStrict",
      "strictNullChecks",
      "strictBindCallApply",
      "strictBuiltinIteratorReturn",
      "strictFunctionTypes",
      "strictPropertyInitialization",
      "noImplicitAny",
      "noImplicitThis",
      "useUnknownInCatchVariables",
    ],
  ],
  ["alwaysStrict", ["strict"]],
  ["strictNullChecks", ["strict"]],
  ["strictBindCallApply", ["strict"]],
  ["strictBuiltinIteratorReturn", ["strict"]],
  ["strictFunctionTypes", ["strict"]],
  ["strictPropertyInitialization", ["strict"]],
  ["noImplicitAny", ["strict"]],
  ["noImplicitThis", ["strict"]],
  ["useUnknownInCatchVariables", ["strict"]],

  ["allowSyntheticDefaultImports", ["esModuleInterop"]],
  ["esModuleInterop", ["allowSyntheticDefaultImports"]],

  ["out", ["outDir", "outFile"]],
  ["outDir", ["out", "outFile"]],
  ["outFile", ["out", "outDir"]],

  ["diagnostics", ["extendedDiagnostics"]],
  ["extendedDiagnostics", ["diagnostics"]],

  ["experimentalDecorators", ["emitDecoratorMetadata"]],
  ["emitDecoratorMetadata", ["experimentalDecorators"]],

  ["files", ["include", "exclude"]],
  ["include", ["files", "exclude"]],
  ["exclude", ["include", "files"]],

  ["importHelpers", ["noEmitHelpers", "downlevelIteration"]],
  ["noEmitHelpers", ["importHelpers"]],
  ["downlevelIteration", ["importHelpers"]],

  ["incremental", ["composite", "tsBuildInfoFile"]],
  ["composite", ["incremental", "tsBuildInfoFile"]],
  ["tsBuildInfoFile", ["incremental", "composite"]],

  ["types", ["typeRoots"]],
  ["typeRoots", ["types"]],

  ["noLib", ["lib"]],
  ["lib", ["noLib"]],

  ["allowJs", ["checkJs", "emitDeclarationOnly"]],
  ["checkJs", ["allowJs", "emitDeclarationOnly"]],
  ["declaration", ["declarationDir", "emitDeclarationOnly"]],
  ["declarationDir", ["declaration"]],
  ["emitDeclarationOnly", ["declaration"]],

  ["module", ["moduleResolution", "esModuleInterop", "allowImportingTsExtensions", "allowArbitraryExtensions", "resolveJsonModule"]],
  ["moduleResolution", ["module", "paths", "baseUrl", "rootDirs", "moduleSuffixes", "customConditions", "resolvePackageJsonExports", "resolvePackageJsonImports"]],
  ["customConditions", ["moduleResolution", "resolvePackageJsonExports", "resolvePackageJsonImports"]],
  ["resolvePackageJsonExports", ["moduleResolution", "customConditions", "resolvePackageJsonImports"]],
  ["resolvePackageJsonImports", ["moduleResolution", "customConditions", "resolvePackageJsonExports"]],

  ["jsx", ["jsxFactory", "jsxFragmentFactory", "jsxImportSource"]],
  ["jsxFactory", ["jsx", "jsxFragmentFactory", "jsxImportSource"]],
  ["jsxFragmentFactory", ["jsx", "jsxFactory", "jsxImportSource"]],
  ["jsxImportSource", ["jsx", "jsxFactory"]],

  ["suppressImplicitAnyIndexErrors", ["noImplicitAny"]],

  ["listFiles", ["explainFiles"]],

  ["preserveValueImports", ["isolatedModules", "importsNotUsedAsValues", "verbatimModuleSyntax"]],
  ["importsNotUsedAsValues", ["preserveValueImports", "verbatimModuleSyntax"]],
];

export const defaultsForOptions: Record<string, string | string[] | undefined> = {
  ...Object.fromEntries(
    Object.entries(schema.definitions.compilerOptions.properties)
      .map(([name, prop]) => [name, extractSchemaDefault(prop)] as const)
      .filter(([, value]) => value !== undefined)
  ),
  ...Object.fromEntries(
    Object.entries(schema.definitions.typeAcquisition.properties)
      .map(([name, prop]) => [name, extractSchemaDefault(prop)] as const)
      .filter(([, value]) => value !== undefined)
  ),
  exclude: [
    "node_modules",
    "bower_components",
    "jspm_packages",
    "[`outDir`](#outDir)",
  ],
  include: ["`[]` if [`files`](#files) is specified;", "`**/*` otherwise."],
  locale: "Platform specific.",
};

export const allowedValues: Record<string, string[] | undefined> = {
  ...Object.fromEntries(
    Object.entries(schema.definitions.compilerOptions.properties)
      .map(([name, prop]) => [name, extractSchemaEnum(prop)] as const)
      .filter(([, values]) => values !== undefined)
  ),
  jsxFactory: ["Any identifier or dotted identifier."],
  lib: undefined,
};

export const releaseToConfigsMap: { [key: string]: AnOption[] } = {
  "7.1": ["contentMappers", "disableDynamicImportExtensionRewriting"],
  "6.0": ["deduplicatePackages"],
  "5.9": ["stableTypeOrdering"],
  "5.8": ["erasableSyntaxOnly", "libReplacement"],
  "5.7": ["rewriteRelativeImportExtensions"],
  "5.6": ["strictBuiltinIteratorReturn", "noUncheckedSideEffectImports", "noCheck"],
  "5.5": ["isolatedDeclarations"],
  "5.0": [
    "allowArbitraryExtensions",
    "allowImportingTsExtensions",
    "customConditions",
    "resolvePackageJsonExports",
    "resolvePackageJsonImports",
    "verbatimModuleSyntax",
  ],
  "4.7": ["moduleDetection", "moduleSuffixes"],
  "4.5": ["preserveValueImports"],
  "4.4": ["exactOptionalPropertyTypes", "useUnknownInCatchVariables"],
  "4.3": ["noImplicitOverride"],
  "4.2": [
    "noPropertyAccessFromIndexSignature",
    "explainFiles",
    "excludeDirectories",
    "excludeFiles",
  ],
  "4.1": [
    "generateTrace",
    "jsxImportSource",
    "noUncheckedIndexedAccess",
    "disableFilenameBasedTypeAcquisition",
  ],
  "4.0": ["jsxFragmentFactory", "disableReferencedProjectLoad"],
  "3.8": [
    "assumeChangesOnlyAffectDirectDependencies",
    "importsNotUsedAsValues",
    "disableSolutionSearching",
    "fallbackPolling",
    "synchronousWatchDirectory",
    "watchDirectory",
    "watchFile",
  ],
  "3.7": [
    "disableSourceOfProjectReferenceRedirect",
    "generateCpuProfile",
    "useDefineForClassFields",
  ],
  "3.5": ["allowUmdGlobalAccess"],
  "3.4": ["incremental", "tsBuildInfoFile"],
  "3.2": ["strictBindCallApply", "showConfig"],
  "3.0": ["composite", "references"],
  "2.9": ["declarationMap", "keyofStringsOnly", "resolveJsonModule"],
  "2.8": ["emitDeclarationOnly", "preserveWatchOutput"],
  "2.7": ["strictPropertyInitialization", "esModuleInterop"],
  "2.6": ["strictFunctionTypes"],
  "2.5": ["noStrictGenericChecks", "preserveSymlinks"],
  "2.3": ["strict", "downlevelIteration", "init", "checkJs"],
  "2.2": ["jsxFactory", "plugins"],
  "2.1": ["extends", "alwaysStrict", "importHelpers"],
  "2.0": [
    "baseUrl",
    "declarationDir",
    "disableSizeLimit",
    "exclude",
    "extendedDiagnostics",
    "include",
    "lib",
    "listEmittedFiles",
    "maxNodeModuleJsDepth",
    "noImplicitThis",
    "noUnusedLocals",
    "noUnusedParameters",
    "paths",
    "rootDirs",
    "skipLibCheck",
    "strictNullChecks",
    "traceResolution",
    "types",
    "typeRoots",
  ],
  "1.8": [
    "allowJs",
    "allowSyntheticDefaultImports",
    "allowUnreachableCode",
    "allowUnusedLabels",
    "forceConsistentCasingInFileNames",
    "noImplicitReturns",
    "noImplicitUseStrict",
    "noFallthroughCasesInSwitch",
    "pretty",
    "reactNamespace",
  ],
  "1.6": [
    "jsx",
    "moduleResolution",
    "outFile",
    "skipDefaultLibCheck",
    "suppressExcessPropertyErrors",
  ],
  "1.5": [
    "emitDecoratorMetadata",
    "experimentalDecorators",
    "files",
    "inlineSourceMap",
    "inlineSources",
    "isolatedModules",
    "listFiles",
    "newLine",
    "noEmit",
    "noEmitHelpers",
    "rootDir",
    "stripInternal",
  ],
  "1.4": ["noEmitOnError", "preserveConstEnums", "suppressImplicitAnyIndexErrors"],
  "1.0": [
    "charset",
    "declaration",
    "diagnostics",
    "emitBOM",
    "mapRoot",
    "module",
    "noErrorTruncation",
    "noImplicitAny",
    "noLib",
    "noResolve",
    "out",
    "outDir",
    "removeComments",
    "sourceMap",
    "sourceRoot",
    "target",
  ],
};

export const additionalOptionDescriptors: Record<string, { categoryCode: number }> = {
  plugins: {
    categoryCode: 6172,
  },
};

/** When a particular compiler flag (or CLI command...) was added  */
export const configToRelease: Record<string, string> = {};
Object.keys(releaseToConfigsMap).forEach((v) => {
  releaseToConfigsMap[v].forEach((key) => {
    configToRelease[key] = v;
  });
});

export const parseMarkdown = (value: string | string[]): string =>
  Array.isArray(value)
    ? `<ul>${value
      .map((element: string) => `<li>${parseMarkdown(element)}</li>`)
      .join("")}</ul>`
    : remark()
      .use(remarkHTML)
      .processSync(String(value).replace(/^[-.0-9_a-z]+$/i, "`$&`"))
      .toString();

type MarkdownNode = {
  type: string;
  value?: unknown;
  alt?: unknown;
  children?: MarkdownNode[];
};

const markdownNodeToPlainText = (node: MarkdownNode): string => {
  if (node.type === "image" && typeof node.alt === "string") return node.alt;
  if (typeof node.value === "string") return node.value;
  return node.children?.map(markdownNodeToPlainText).join("") ?? "";
};

export const parseMarkdownToPlainText = (value: string): string =>
  markdownNodeToPlainText(remark().parse(value) as MarkdownNode);
