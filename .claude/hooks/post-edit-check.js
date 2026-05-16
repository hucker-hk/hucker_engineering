#!/usr/bin/env node

const chunks = [];

process.stdin.on("data", chunk => chunks.push(chunk));
process.stdin.on("end", () => {
  const inputText = Buffer.concat(chunks).toString("utf8").trim();
  let payload = {};

  if (inputText) {
    try {
      payload = JSON.parse(inputText);
    } catch {
      console.error("Warning: hook input is not valid JSON; post-edit checks were skipped.");
      process.exit(0);
    }
  }

  const toolInput = payload.tool_input || {};
  const filePath = String(
    toolInput.file_path ||
      toolInput.path ||
      toolInput.notebook_path ||
      ""
  )
    .replace(/\\/g, "/")
    .toLowerCase();

  if (/\.(ts|tsx|js|jsx|dart|cs)$/.test(filePath)) {
    console.error("Reminder: run the project typecheck after editing source files.");
  } else if (filePath.endsWith(".prisma")) {
    console.error("Reminder: run prisma validate and prisma generate after schema changes.");
  } else if (/\.(unity|prefab|asset)$/.test(filePath)) {
    console.error("Reminder: verify the scene/component after editing Unity assets.");
  } else if (/\.(sql|migration)$/.test(filePath) || filePath.includes("/migrations/")) {
    console.error("Reminder: run migration validation or the relevant data tests.");
  }

  process.exit(0);
});
