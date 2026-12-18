#!/usr/bin/env node
/**
 * check-docs-drift.mjs
 *
 * Fast deterministic guard against documentation, workflow, and registry drift.
 * Fails with exit code 1 if docs reference retired paths, invalid pnpm scripts,
 * mismatched Node versions, broken CLAUDE.md->AGENTS.md links, or stale UI registry outputs.
 */

import { existsSync, lstatSync, readFileSync, readlinkSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { README_END, README_START, formatCliComponentsMarkdown } from "./sync-registry.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const errors = [];

function fail(scope, message) {
  errors.push(`[${scope}] ${message}`);
}

function read(relPath) {
  return readFileSync(join(ROOT, relPath), "utf8");
}

function stripFencedBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, "");
}

function checkAgentSourceOfTruth() {
  if (!existsSync(join(ROOT, "AGENTS.md"))) {
    fail("agents", "AGENTS.md is missing at repo root.");
    return;
  }

  const claudePath = join(ROOT, "CLAUDE.md");
  if (!existsSync(claudePath)) {
    fail("agents", "CLAUDE.md is missing (expected symlink to AGENTS.md).");
    return;
  }

  const stat = lstatSync(claudePath);
  if (stat.isSymbolicLink()) {
    const target = readlinkSync(claudePath);
    if (target !== "AGENTS.md") {
      fail("agents", `CLAUDE.md symlink points to "${target}", expected "AGENTS.md".`);
    }
    return;
  }

  const content = read("CLAUDE.md").trim();
  if (content !== "@AGENTS.md") {
    fail("agents", "CLAUDE.md must be a symlink to AGENTS.md (or contain only '@AGENTS.md').");
  }
}

function checkNodeRuntimeParity() {
  if (!existsSync(join(ROOT, ".nvmrc"))) {
    fail("node-version", ".nvmrc is missing.");
    return;
  }

  const nvmrc = read(".nvmrc").trim();
  const majorMatch = nvmrc.match(/^v?(\d+)/);
  if (!majorMatch?.[1]) {
    fail("node-version", `.nvmrc value "${nvmrc}" does not start with a major version.`);
    return;
  }
  const major = majorMatch[1];

  const rootPkg = JSON.parse(read("package.json"));
  if (!String(rootPkg.engines?.node ?? "").includes(major)) {
    fail("node-version", `package.json engines.node ("${rootPkg.engines?.node ?? ""}") does not match Node ${major}.`);
  }

  const cliPkg = JSON.parse(read("packages/cli/package.json"));
  if (!String(cliPkg.engines?.node ?? "").includes(major)) {
    fail("node-version", `packages/cli/package.json engines.node ("${cliPkg.engines?.node ?? ""}") does not match Node ${major}.`);
  }

  const tsupConfig = read("packages/cli/tsup.config.ts");
  if (!tsupConfig.includes(`"node${major}"`)) {
    fail("node-version", `packages/cli/tsup.config.ts target should reference "node${major}".`);
  }

  for (const wfPath of [".github/workflows/ci.yml", ".github/workflows/publish.yml"]) {
    const wf = read(wfPath);
    const nodeLines = [...wf.matchAll(/node-version:\s*['"]?(\d+)/g)];
    if (nodeLines.length === 0) {
      fail("node-version", `${wfPath} has no node-version step.`);
    }
    for (const match of nodeLines) {
      if (match[1] !== major) {
        fail("node-version", `${wfPath} specifies node-version: ${match[1]}, expected ${major}.`);
      }
    }
  }

  const runtimeDocChecks = [
    ["AGENTS.md", new RegExp(`Node\\.js\\s*>=?${major}`)],
    ["packages/cli/README.md", new RegExp(`Node\\.js\\s*${major}\\+`)],
    ["src/app/components/installation/page.tsx", new RegExp(`Node\\.js\\s*${major}\\+`)],
  ];

  for (const [file, pattern] of runtimeDocChecks) {
    if (!pattern.test(read(file))) {
      fail("node-version", `${file} does not document Node.js ${major}.`);
    }
  }
}

function checkUiRegistryAndDocsParity() {
  const registryRaw = read("src/lib/ui-registry.json");
  const cliRegistryRaw = read("packages/cli/src/registry/registry-data.json");
  if (registryRaw.trim() !== cliRegistryRaw.trim()) {
    fail("registry", "packages/cli/src/registry/registry-data.json is out of sync with src/lib/ui-registry.json (run node scripts/sync-registry.mjs).");
  }

  const registry = JSON.parse(registryRaw);
  const siteTemplates = read("src/lib/ui-templates.generated.ts");
  const cliTemplates = read("packages/cli/src/registry/templates.ts");
  const docsNav = read("src/features/docs/components/docs-nav.ts");

  for (const entry of registry) {
    const templateToken = `  "${entry.templateKey}": \``;
    if (!siteTemplates.includes(templateToken)) {
      fail("registry", `src/lib/ui-templates.generated.ts missing "${entry.templateKey}" (run node scripts/sync-registry.mjs).`);
    }
    if (!cliTemplates.includes(templateToken)) {
      fail("registry", `packages/cli/src/registry/templates.ts missing "${entry.templateKey}" (run node scripts/sync-registry.mjs).`);
    }

    if (entry.target === "components") {
      const uiRel = `src/ui/${entry.outputFile}`;
      if (!existsSync(join(ROOT, uiRel))) {
        fail("registry", `Missing component file ${uiRel} for registry entry "${entry.name}".`);
      }

      const pageRel = `src/app/components/${entry.name}/page.tsx`;
      if (!existsSync(join(ROOT, pageRel))) {
        fail("docs-nav", `Missing docs page ${pageRel} for UI component "${entry.name}".`);
      }

      if (!docsNav.includes(`/components/${entry.name}`)) {
        fail("docs-nav", `src/features/docs/components/docs-nav.ts missing navigation link "/components/${entry.name}".`);
      }
    }
  }
}

function checkScriptsInDocs() {
  const rootPkg = JSON.parse(read("package.json"));
  const validScripts = new Set(Object.keys(rootPkg.scripts ?? {}));
  const pnpmBuiltins = new Set([
    "install",
    "add",
    "remove",
    "update",
    "dlx",
    "exec",
    "audit",
    "why",
    "peers",
    "config",
    "publish",
    "create",
    "clean",
    "run",
  ]);

  const filesToCheck = [
    "README.md",
    "AGENTS.md",
    "CONTRIBUTING.md",
    "docs/publishing-package.md",
    ".claude/commands/pr.md",
  ];

  for (const relPath of filesToCheck) {
    const content = read(relPath);
    const snippets = [];

    // Match inline code commands like `pnpm check:docs`
    for (const m of content.matchAll(/`([^`\n]*\bpnpm\s+[^`\n]*)`/g)) {
      if (m[1]) snippets.push(m[1]);
    }
    // Match fenced shell code blocks only (avoid commit-message / tree blocks)
    for (const m of content.matchAll(/```(?:bash|sh|zsh|shell|console)\n([\s\S]*?)```/g)) {
      if (m[1]) snippets.push(m[1]);
    }

    for (const snippet of snippets) {
      for (const match of snippet.matchAll(/(?:^|[;&|`\s])pnpm\s+([a-zA-Z][a-zA-Z0-9:_-]*)/gm)) {
        const cmd = match[1];
        if (!cmd || pnpmBuiltins.has(cmd)) continue;
        if (!validScripts.has(cmd)) {
          fail("scripts", `${relPath} references "pnpm ${cmd}" which is not defined in root package.json scripts.`);
        }
      }
    }
  }
}

function checkOperationalDocsAndRetiredTerms() {
  const docFiles = [
    "README.md",
    "AGENTS.md",
    "CONTRIBUTING.md",
    "docs/README.md",
    "docs/publishing-package.md",
    "src/ui/README.md",
    "src/lib/README.md",
    ".claude/commands/commit.md",
    ".claude/commands/pr.md",
  ];

  for (const relPath of docFiles) {
    const raw = read(relPath);
    const prose = stripFencedBlocks(raw);
    const pathMatches = prose.matchAll(/`((?:src|packages|scripts|\.github)\/[^`\s]+)`/g);
    for (const match of pathMatches) {
      const target = match[1].replace(/#.*$/, "");
      if (
        target.includes("*") ||
        target.includes("<") ||
        target.includes(">") ||
        target.includes("[") ||
        target.includes("{") ||
        target.endsWith("/")
      ) {
        continue;
      }
      // Only check file-like references (with an extension) or known top files
      if (!/\.[a-z0-9]+$/i.test(target)) continue;
      if (!existsSync(join(ROOT, target))) {
        fail("doc-paths", `${relPath} references missing path "${target}".`);
      }
    }
  }

  const publishYml = read(".github/workflows/publish.yml");
  if (/NPM_TOKEN|NODE_AUTH_TOKEN/.test(publishYml)) {
    fail("retired", ".github/workflows/publish.yml must use OIDC Trusted Publishing without NPM_TOKEN/NODE_AUTH_TOKEN.");
  }

  const publishingDoc = read("docs/publishing-package.md");
  if (/NODE_AUTH_TOKEN|Automation token/.test(publishingDoc)) {
    fail("retired", "docs/publishing-package.md still documents retired NPM_TOKEN Automation / NODE_AUTH_TOKEN workflow.");
  }

  const uiReadme = read("src/ui/README.md");
  if (/does not use generated shadcn registry/i.test(uiReadme)) {
    fail("retired", "src/ui/README.md contains outdated statement claiming no registry files are generated.");
  }

  for (const relPath of ["AGENTS.md", "src/lib/README.md"]) {
    const content = read(relPath);
    if (/axios instance|Axios is listed/i.test(content)) {
      fail("retired", `${relPath} still claims Axios is installed/used (repo uses fetch-based createApiClient).`);
    }
  }

  for (const relPath of ["AGENTS.md", "README.md", "CONTRIBUTING.md", ".claude/commands/commit.md"]) {
    const content = read(relPath);
    if (/src\/app\/docs\//.test(content)) {
      fail("retired", `${relPath} references retired path "src/app/docs/" instead of "src/app/components/".`);
    }
  }
}

function checkCliReadmeParity() {
  const cliReadme = read("packages/cli/README.md");
  const startIdx = cliReadme.indexOf(README_START);
  const endIdx = cliReadme.indexOf(README_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    fail("cli-readme", "packages/cli/README.md is missing <!-- COMPONENTS:START --> ... <!-- COMPONENTS:END --> markers.");
    return;
  }

  const registry = JSON.parse(read("src/lib/ui-registry.json"));
  const expectedSection = formatCliComponentsMarkdown(registry);
  const actualSection = cliReadme.slice(startIdx, endIdx + README_END.length);
  if (actualSection !== expectedSection) {
    fail("cli-readme", "packages/cli/README.md component catalog is out of sync with src/lib/ui-registry.json (run node scripts/sync-registry.mjs).");
  }

  const cliIndex = read("packages/cli/src/index.ts");
  for (const match of cliIndex.matchAll(/\.option\("([^"]+)"/g)) {
    const rawFlag = match[1] ?? "";
    const longFlag = rawFlag.match(/--[a-z0-9-]+/i)?.[0];
    if (longFlag && !cliReadme.includes(longFlag)) {
      fail("cli-readme", `packages/cli/README.md is missing CLI flag "${longFlag}" defined in packages/cli/src/index.ts.`);
    }
  }
}

checkAgentSourceOfTruth();
checkNodeRuntimeParity();
checkUiRegistryAndDocsParity();
checkCliReadmeParity();
checkScriptsInDocs();
checkOperationalDocsAndRetiredTerms();

if (errors.length > 0) {
  console.error(`✖ Documentation drift check failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("✓ Docs sync check passed (agent files, Node parity, registry↔nav↔pages, scripts, and paths).");
