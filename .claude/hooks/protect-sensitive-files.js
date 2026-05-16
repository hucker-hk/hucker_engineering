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
      console.error("Blocked: hook input is not valid JSON.");
      process.exit(2);
    }
  }

  const toolInput = payload.tool_input || {};
  const rawPath =
    toolInput.file_path ||
    toolInput.path ||
    toolInput.notebook_path ||
    "";

  const normalizedPath = String(rawPath).replace(/\\/g, "/").toLowerCase();
  const fileName = normalizedPath.split("/").pop() || "";
  const pathSegments = normalizedPath.split("/").filter(Boolean);

  // Known limitation: symlinks to sensitive files bypass this hook because
  // it checks path strings, not resolved targets. This is inherent to the
  // path-based design and cannot be fixed without fs.realpathSync, which
  // would add I/O overhead and may not resolve correctly for non-existent paths.

  const sensitive =
    // Environment / config files
    fileName === ".env" ||
    fileName.startsWith(".env.") ||
    fileName === ".envrc" ||
    fileName === ".npmrc" ||
    fileName === ".netrc" ||
    fileName === ".gitconfig" ||
    fileName === ".pgpass" ||
    fileName === ".htpasswd" ||
    fileName === ".vault-token" ||
    fileName.startsWith("appsettings.production.") ||
    fileName === "wp-config.php" ||
    fileName === "terraform.tfstate" ||
    fileName.startsWith("terraform.tfstate.") ||
    // Certificate / key files
    fileName.endsWith(".pem") ||
    fileName.endsWith(".key") ||
    fileName.endsWith(".p12") ||
    fileName.endsWith(".pfx") ||
    // SSH
    normalizedPath.includes("/.ssh/") ||
    normalizedPath.endsWith("/id_rsa") ||
    normalizedPath.endsWith("/id_dsa") ||
    normalizedPath.endsWith("/id_ecdsa") ||
    normalizedPath.endsWith("/id_ed25519") ||
    fileName === "id_rsa" ||
    fileName === "id_dsa" ||
    fileName === "id_ecdsa" ||
    fileName === "id_ed25519" ||
    // GPG
    normalizedPath.includes("/.gnupg/") ||
    // Kubernetes / Docker / AWS
    normalizedPath.includes("/.kube/") ||
    normalizedPath.includes("/.docker/") ||
    normalizedPath.includes("/.aws/") ||
    // Secrets directory or filename
    pathSegments.includes("secrets") ||
    pathSegments.includes(".secrets") ||
    fileName.startsWith("secrets.") ||
    fileName.startsWith("secret.") ||
    // Credentials directory or filename
    pathSegments.includes("credentials") ||
    normalizedPath.includes("/credentials/") ||
    fileName.startsWith("credentials.") ||
    normalizedPath.includes("credentials.json") ||
    // Service accounts / private keys (both hyphen and underscore)
    normalizedPath.includes("service-account") ||
    normalizedPath.includes("service_account") ||
    normalizedPath.includes("private-key") ||
    normalizedPath.includes("private_key");

  if (sensitive) {
    console.error("Blocked: sensitive files must not be edited by Claude.");
    process.exit(2);
  }

  process.exit(0);
});
