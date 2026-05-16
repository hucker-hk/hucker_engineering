#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

let blockers = 0;
let highs = 0;
let mediums = 0;
let lows = 0;

const root = path.resolve(__dirname, "..");

const requiredCommands = [
  "adapt-project",
  "build-feature",
  "clean",
  "commit-ready",
  "project-doctor",
  "new-feature",
  "review-all",
  "review-architecture",
  "review-security",
  "review-ui",
  "update-docs",
];

const requiredAgents = [
  "api-reviewer",
  "architecture-guardian",
  "build-error-resolver",
  "data-reviewer",
  "doc-updater",
  "feature-builder",
  "product-planner",
  "refactor-cleaner",
  "security-reviewer",
  "test-runner",
  "ui-reviewer",
];

const requiredRules = [
  "architecture",
  "git-workflow",
  "llm-behavior",
  "migration",
  "security",
  "testing",
  "ui",
];

const requiredSkills = [
  "feature-workflow",
  "game-patterns",
  "review-output-format",
  "tdd-workflow",
  "ui-patterns",
];

function rel(filePath) {
  return path.relative(root, filePath).replace(/\\/g, "/") || ".";
}

function exists(filePath) {
  return fs.existsSync(path.join(root, filePath));
}

function read(filePath) {
  return fs.readFileSync(path.join(root, filePath), "utf8");
}

function pass(message) {
  console.log(`  [PASS]  ${message}`);
}

function warn(message) {
  console.log(`  [WARN]  ${message}`);
  mediums += 1;
}

function failHigh(message) {
  console.log(`  [HIGH]  ${message}`);
  highs += 1;
}

function failBlock(message) {
  console.log(`  [BLOCK] ${message}`);
  blockers += 1;
}

function info(message) {
  console.log(`  [INFO]  ${message}`);
}

function section(title) {
  console.log("");
  console.log(`--- ${title} ---`);
}

function checkFile(filePath) {
  if (exists(filePath) && fs.statSync(path.join(root, filePath)).isFile()) {
    pass(`${filePath} exists`);
  } else {
    failBlock(`${filePath} missing`);
  }
}

function checkDir(dirPath) {
  if (exists(dirPath) && fs.statSync(path.join(root, dirPath)).isDirectory()) {
    pass(`${dirPath}/ exists`);
  } else {
    failBlock(`${dirPath}/ missing`);
  }
}

function checkRequiredFiles() {
  for (const command of requiredCommands) {
    checkFile(`.claude/commands/${command}.md`);
  }

  for (const agent of requiredAgents) {
    checkFile(`.claude/agents/${agent}.md`);
  }

  for (const rule of requiredRules) {
    checkFile(`.claude/rules/${rule}.md`);
  }

  for (const skill of requiredSkills) {
    checkFile(`.claude/skills/${skill}/SKILL.md`);
  }

  checkFile(".claude/hooks/protect-sensitive-files.js");
  checkFile(".claude/hooks/post-edit-check.js");
  checkFile(".claude/memory/workflow.md");
  checkFile("project-profile.md");
  checkFile("review-routing.md");
}

function parseJson(filePath, required = true) {
  if (!exists(filePath)) {
    if (required) failBlock(`${filePath} missing`);
    return null;
  }

  try {
    const parsed = JSON.parse(read(filePath));
    pass(`${filePath} is valid JSON`);
    return parsed;
  } catch (error) {
    failBlock(`${filePath} is not valid JSON: ${error.message}`);
    return null;
  }
}

function runHook(script, input, expectedExit, label, expectedOutput) {
  if (!exists(script)) {
    failBlock(`${script} not found`);
    return;
  }

  const result = spawnSync(process.execPath, [path.join(root, script)], {
    input,
    encoding: "utf8",
    cwd: root,
    timeout: 10000,
  });

  if (result.error) {
    failBlock(`${label}: spawn failed — ${result.error.message}`);
    return;
  }

  if (result.status === null) {
    failBlock(`${label}: process killed by signal ${result.signal || "unknown"}`);
    return;
  }

  const output = `${result.stdout || ""}${result.stderr || ""}`;

  if (result.status === expectedExit && (!expectedOutput || output.includes(expectedOutput))) {
    pass(`${label} (exit ${result.status})`);
  } else if (result.status === expectedExit) {
    failHigh(`${label}: exit matched, but expected output was missing: ${expectedOutput}`);
  } else {
    failHigh(`${label}: expected exit ${expectedExit}, got ${result.status}`);
  }
}

function listFiles(dirPath, extension) {
  const fullDir = path.join(root, dirPath);
  if (!fs.existsSync(fullDir)) return [];

  return fs
    .readdirSync(fullDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(extension))
    .map(entry => path.join(fullDir, entry.name));
}

function commandText() {
  return listFiles(".claude/commands", ".md")
    .map(filePath => read(rel(filePath)))
    .join("\n");
}

function checkHookReferences(settings) {
  const hooks = settings?.hooks || {};
  const hookPaths = [];

  for (const entries of Object.values(hooks)) {
    for (const entry of entries || []) {
      for (const hook of entry.hooks || []) {
        const match = String(hook.command || "").match(/(?:node|bash|sh)\s+(\S+)/);
        if (match) hookPaths.push(match[1]);
      }
    }
  }

  if (hookPaths.length === 0) {
    warn("No hook command paths found in settings");
    return;
  }

  for (const hookPath of hookPaths) {
    if (exists(hookPath)) {
      pass(`Hook script exists: ${hookPath}`);
    } else {
      failBlock(`Hook script missing: ${hookPath} (referenced in settings)`);
    }
  }
}

function checkHookMatchers(settings) {
  const requiredTools = ["Edit", "MultiEdit", "Write", "NotebookEdit"];
  const events = ["PreToolUse", "PostToolUse"];

  for (const event of events) {
    const matcherStrings = (settings?.hooks?.[event] || [])
      .map(entry => String(entry.matcher || ""));

    const missing = requiredTools.filter(tool => {
      return !matcherStrings.some(m => {
        const parts = m.split("|");
        return parts.includes(tool);
      });
    });

    if (missing.length === 0) {
      pass(`${event} hook matcher covers ${requiredTools.join(", ")}`);
    } else {
      failHigh(`${event} hook matcher missing: ${missing.join(", ")}`);
    }
  }
}

function checkAgents() {
  const agents = new Set(listFiles(".claude/agents", ".md").map(filePath => path.basename(filePath, ".md")));
  const commands = commandText();

  if (agents.size === 0) {
    failBlock("No agent definitions found");
    return;
  }

  for (const agent of agents) {
    if (commands.includes(agent)) {
      pass(`Agent used: ${agent}`);
    } else {
      info(`Agent defined but not referenced in commands: ${agent}`);
    }
  }

  const referencedAgents = new Set();
  for (const agent of requiredAgents) {
    if (commands.includes(agent)) referencedAgents.add(agent);
  }

  for (const match of commands.matchAll(/\b[a-z][a-z-]+(?:reviewer|guardian|runner|builder|planner|resolver|cleaner|updater)\b/g)) {
    referencedAgents.add(match[0]);
  }

  for (const agent of referencedAgents) {
    if (!agents.has(agent)) {
      failBlock(`Command references missing agent: ${agent}`);
    }
  }
}

function checkCommandPathRefs() {
  const refs = new Set();

  for (const filePath of listFiles(".claude/commands", ".md")) {
    const text = read(rel(filePath));
    for (const match of text.matchAll(/`([^`]*\.md)`/g)) {
      refs.add(match[1].trim());
    }
  }

  let broken = 0;
  for (const refPath of refs) {
    if (/^https?:/.test(refPath) || /^[/~]/.test(refPath) || /<[^>]+>/.test(refPath) || /\{[^}]+\}/.test(refPath)) {
      continue;
    }

    if (!exists(refPath)) {
      failBlock(`Broken path ref: ${refPath}`);
      broken += 1;
    }
  }

  if (broken === 0) {
    pass("All .md path references in commands resolve to existing files");
  }
}

function checkProjectProfile() {
  if (!exists("project-profile.md")) {
    failHigh("project-profile.md not found");
    return;
  }

  const text = read("project-profile.md");
  const languages = text.match(/^- Languages:\s*(.+)$/m)?.[1]?.trim();

  if (languages) {
    pass(`project-profile.md: Languages = ${languages}`);
  } else {
    warn("project-profile.md: Languages not filled in");
  }

  if (text.includes("| doctor self-check |") && text.includes("node .claude/doctor.js")) {
    pass("project-profile.md: cross-platform doctor command present");
  } else {
    warn("project-profile.md: cross-platform doctor command missing");
  }

  if (!/npm run lint|npm run test|npx tsc/.test(text)) {
    pass("project-profile.md: no nonexistent npm verification commands listed");
  } else {
    failHigh("project-profile.md: nonexistent npm verification commands are still listed");
  }
}

function checkPermissions(settings) {
  const deny = settings?.permissions?.deny || [];
  const allow = settings?.permissions?.allow || [];
  const ask = settings?.permissions?.ask || [];
  const denyText = deny.join(" ");
  const allowText = allow.join(" ");

  if (deny.some(rule => rule.includes(".env"))) {
    pass(".env reads are denied");
  } else {
    failHigh(".env reads are not denied in settings");
  }

  if (deny.some(rule => rule.includes("curl")) && deny.some(rule => rule.includes("wget"))) {
    pass("curl/wget are denied");
  } else {
    warn("curl/wget are not both denied in settings");
  }

  if (allow.length > 0) {
    pass("Safe commands have allow rules");
  } else {
    warn("No allow rules defined in settings");
  }

  if (!/npm run|npx|node \.claude\/hooks\/\*\.js/.test(allowText)) {
    pass("Allow rules avoid nonexistent npm checks and hook wildcards");
  } else {
    failHigh("Allow rules still include nonexistent npm checks or hook wildcards");
  }

  const extraSecretReads = [".npmrc", ".envrc", ".ssh"];
  const missingSecretReads = extraSecretReads.filter(pattern => !denyText.includes(pattern));
  if (missingSecretReads.length === 0) {
    pass("Common secret read paths are denied");
  } else {
    failHigh(`Common secret read paths missing from deny rules: ${missingSecretReads.join(", ")}`);
  }

  if ([...ask, ...deny].some(rule => rule.includes("rm"))) {
    pass("rm commands are controlled (ask or deny)");
  } else {
    warn("rm commands are not controlled in settings");
  }

  if (/deploy|publish|release/.test(denyText)) {
    pass("deploy/publish/release are denied");
  } else {
    failHigh("deploy/publish/release are not denied in settings");
  }

  if (/push\s*--force|push\s*-f/.test(denyText)) {
    pass("git push --force is denied");
  } else {
    warn("git push --force is not denied in settings");
  }
}

function checkReviewRouting() {
  if (!exists("review-routing.md")) return;

  const text = read("review-routing.md");
  const requiredHints = [
    ".claude/settings*.json",
    ".claude/hooks/**",
    ".claude/commands/**",
    ".claude/agents/**",
    ".claude/skills/**",
    ".claude/rules/**",
  ];
  const missing = requiredHints.filter(hint => !text.includes(hint));

  if (missing.length === 0) {
    pass("review-routing.md: harness path hints are present");
  } else {
    failHigh(`review-routing.md: missing harness path hints: ${missing.join(", ")}`);
  }

  if (text.includes("unless user explicitly accepts documented risk")) {
    pass("review-routing.md: high severity gate includes documented-risk exception");
  } else {
    failHigh("review-routing.md: high severity gate is not explicit");
  }
}

function checkBuildFeatureGate() {
  if (!exists(".claude/commands/build-feature.md")) return;

  const text = read(".claude/commands/build-feature.md");
  if (/status:\s*approved/i.test(text) && /status:\s*draft/i.test(text)) {
    pass("/build-feature checks approved plan status");
  } else {
    failHigh("/build-feature does not define an executable approved-plan gate");
  }
}

function checkDuplicateStructure() {
  const rootDirs = ["commands", "agents", "hooks", "rules", "skills", "memory", "plans"];
  let duplicateCount = 0;

  for (const dir of rootDirs) {
    if (exists(dir) && exists(`.claude/${dir}`)) {
      warn(`${dir}/ exists at both root and .claude/`);
      duplicateCount += 1;
    } else if (exists(dir) && !exists(`.claude/${dir}`)) {
      failHigh(`${dir}/ exists at root but not in .claude/`);
    }
  }

  if (exists("settings.json") && exists(".claude/settings.json")) {
    warn("settings.json exists at both root and .claude/");
    duplicateCount += 1;
  }

  if (duplicateCount === 0) {
    pass("No duplicate root-level directories found");
  }
}

function checkGitignore() {
  if (!exists(".claude/settings.local.json")) {
    pass("No local Claude settings file present");
    return;
  }

  if (!exists(".gitignore")) {
    warn(".claude/settings.local.json exists, but .gitignore is missing");
    return;
  }

  const lines = read(".gitignore")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#"));

  if (lines.includes(".claude/settings.local.json")) {
    pass(".claude/settings.local.json is ignored by git");
  } else {
    warn(".claude/settings.local.json exists, but is not ignored by git");
  }
}

function checkGitIntegrity() {
  const gitCheck = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], {
    encoding: "utf8",
    cwd: root,
    timeout: 5000,
  });

  if (gitCheck.status !== 0 || !gitCheck.stdout?.trim()?.startsWith("true")) {
    warn("Not inside a git repository — clone/migration integrity cannot be verified");
    return;
  }

  const lsFiles = spawnSync("git", ["ls-files"], {
    encoding: "utf8",
    cwd: root,
    timeout: 10000,
  });

  if (lsFiles.status !== 0) {
    failHigh("git ls-files failed — cannot verify file tracking");
    return;
  }

  const tracked = new Set(lsFiles.stdout.trim().split(/\r?\n/).filter(Boolean));

  const requiredHarnessFiles = [
    "CLAUDE.md",
    ".claude/settings.json",
    ".claude/doctor.js",
    ".claude/doctor.sh",
  ];

  for (const command of requiredCommands) {
    requiredHarnessFiles.push(`.claude/commands/${command}.md`);
  }
  for (const agent of requiredAgents) {
    requiredHarnessFiles.push(`.claude/agents/${agent}.md`);
  }
  for (const rule of requiredRules) {
    requiredHarnessFiles.push(`.claude/rules/${rule}.md`);
  }
  for (const skill of requiredSkills) {
    requiredHarnessFiles.push(`.claude/skills/${skill}/SKILL.md`);
  }
  requiredHarnessFiles.push(".claude/hooks/protect-sensitive-files.js");
  requiredHarnessFiles.push(".claude/hooks/post-edit-check.js");
  requiredHarnessFiles.push(".claude/memory/workflow.md");
  requiredHarnessFiles.push("project-profile.md");
  requiredHarnessFiles.push("review-routing.md");
  requiredHarnessFiles.push("README.md");
  requiredHarnessFiles.push("doctor-checklist.md");
  requiredHarnessFiles.push("commands-reference.md");

  let untracked = 0;
  for (const filePath of requiredHarnessFiles) {
    if (tracked.has(filePath)) {
      pass(`Git tracked: ${filePath}`);
    } else if (exists(filePath)) {
      failHigh(`Untracked in git: ${filePath} — file exists locally but not in git index (clone/migration risk)`);
      untracked += 1;
    } else {
      failBlock(`Missing and untracked: ${filePath} — not in git index and not on disk`);
    }
  }

  if (untracked === 0) {
    pass("All required harness files are tracked in git");
  }

  if (tracked.has(".claude/settings.local.json")) {
    failHigh(".claude/settings.local.json is tracked in git — should be gitignored");
  } else {
    pass(".claude/settings.local.json is not tracked in git");
  }
}

console.log("========================================");
console.log(" Harness Doctor - Self-Check");
console.log("========================================");

section("1. Required Files");
checkFile("CLAUDE.md");
checkFile(".claude/settings.json");
checkFile(".claude/doctor.js");
checkDir(".claude/commands");
checkDir(".claude/agents");
checkDir(".claude/rules");
checkDir(".claude/hooks");
checkDir(".claude/plans");
checkDir(".claude/skills");
checkDir(".claude/memory");

section("2. Settings JSON");
const settings = parseJson(".claude/settings.json");
parseJson(".claude/settings.local.json", false);

section("3. Hook Scripts");
runHook(
  ".claude/hooks/protect-sensitive-files.js",
  '{"tool_input":{"file_path":"src/example.ts"}}',
  0,
  "protect-sensitive-files: normal path"
);
runHook(
  ".claude/hooks/protect-sensitive-files.js",
  '{"tool_input":{"file_path":"apps/demo/.env.local"}}',
  2,
  "protect-sensitive-files: blocks .env.local",
  "Blocked:"
);
runHook(
  ".claude/hooks/protect-sensitive-files.js",
  '{"tool_input":{"file_path":"home/user/.ssh/id_ed25519"}}',
  2,
  "protect-sensitive-files: blocks SSH private key",
  "Blocked:"
);
runHook(
  ".claude/hooks/protect-sensitive-files.js",
  '{"tool_input":{"file_path":"packages/app/.npmrc"}}',
  2,
  "protect-sensitive-files: blocks .npmrc",
  "Blocked:"
);
runHook(
  ".claude/hooks/protect-sensitive-files.js",
  '{"tool_input":{"file_path":"config/secrets/api.key"}}',
  2,
  "protect-sensitive-files: blocks .key in secrets/",
  "Blocked:"
);
runHook(
  ".claude/hooks/post-edit-check.js",
  '{"tool_input":{"file_path":"src/example.ts"}}',
  0,
  "post-edit-check: .ts file reminder",
  "Reminder:"
);
runHook(
  ".claude/hooks/post-edit-check.js",
  '{"tool_input":{"file_path":"db\\\\migrations\\\\001_initial"}}',
  0,
  "post-edit-check: Windows migration path reminder",
  "Reminder:"
);

section("4. Hook References");
checkHookReferences(settings);
checkHookMatchers(settings);

section("5. Agent Definitions");
checkAgents();

section("5b. Path References in Commands");
checkCommandPathRefs();

section("5c. Required File Inventory");
checkRequiredFiles();

section("6. Project Profile");
checkProjectProfile();

section("7. Permission Policy");
checkPermissions(settings);

section("7b. Review Workflow Policy");
checkReviewRouting();
checkBuildFeatureGate();

section("8. Root vs .claude/ Consistency");
checkDuplicateStructure();

section("9. Local Git Hygiene");
checkGitignore();

section("10. Git Integrity");
checkGitIntegrity();

console.log("");
console.log("========================================");
console.log(" Summary");
console.log("========================================");
console.log(`  Blockers: ${blockers}`);
console.log(`  High:     ${highs}`);
console.log(`  Medium:   ${mediums}`);
console.log(`  Low:      ${lows}`);
console.log("");

if (blockers > 0) {
  console.log("  RESULT: FAIL");
  console.log("  Fix blockers before using the harness.");
  process.exit(2);
}

if (highs > 0) {
  console.log("  RESULT: FAIL (high severity issues)");
  console.log("  Fix high-severity issues or accept the risk.");
  process.exit(1);
}

if (mediums > 0) {
  console.log("  RESULT: PASS WITH WARNINGS");
  console.log("  Review medium-severity findings.");
  process.exit(0);
}

console.log("  RESULT: PASS");
