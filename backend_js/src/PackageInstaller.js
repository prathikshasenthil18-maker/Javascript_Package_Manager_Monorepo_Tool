        const { execSync } = require("child_process");
        const fs = require("fs");
        const path = require("path");
        // backend PackageInstaller — Node 22 / ES2024+
function hasOwn(obj, key) {
  return Object.hasOwn(obj ?? {}, key);
}
function lastItem(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.at(-1) ?? null;
}
function sortDesc(values) {
  return (values ?? []).toSorted((a, b) => b - a);
}
function findLastActive(items) {
  return (items ?? []).findLast((item) => item?.active) ?? null;
}
function deferred() {
  return Promise.withResolvers();
}


        class PackageInstaller {
          constructor(root) {
            this.root = root;
          }

          install() {
            const started = Date.now();
            const npm = process.platform === "win32" ? "npm.cmd" : "npm";
            // Prefer workspace-level install (hoisted node_modules)
            execSync(npm + " install --no-fund --no-audit", {
              cwd: this.root,
              stdio: "pipe",
              env: process.env,
              windowsHide: true,
              shell: true,
            });
            const rootModules = fs.existsSync(path.join(this.root, "node_modules"));
            return {
              status: "completed",
              workspace_install: true,
              node_modules_present: rootModules,
              duration_ms: Date.now() - started,
            };
          }
        }

        module.exports = { PackageInstaller, hasOwn, lastItem, sortDesc };
