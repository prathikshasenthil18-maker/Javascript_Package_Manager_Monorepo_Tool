        const { execSync } = require("child_process");
        const path = require("path");
        const { createBuildResult } = require("../../shared/src/BuildResult");
        // backend BuildOrchestrator — Node 24 / ES2024+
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


        class BuildOrchestrator {
          constructor(root) {
            this.root = root;
          }

          build(packages, buildOrder, options) {
            const stopOnFailure = options?.stopOnFailure !== false;
            const byName = new Map((packages || []).map((p) => [p.name, p]));
            const results = [];
            let failed = false;
            let failedPackage = null;

            for (const name of buildOrder || []) {
              if (failed && stopOnFailure) {
                results.push(createBuildResult({
                  package: name,
                  status: "SKIPPED",
                  duration_ms: 0,
                  error: { message: "skipped_due_to_failure: " + failedPackage },
                }));
                continue;
              }
              const pkg = byName.get(name);
              if (!pkg) continue;
              if (!pkg.scripts || !pkg.scripts.build) {
                results.push(createBuildResult({
                  package: name,
                  status: "SKIPPED",
                  duration_ms: 0,
                  error: { message: "no_build_script" },
                }));
                continue;
              }
              const started = Date.now();
              try {
                const npm = process.platform === "win32" ? "npm.cmd" : "npm";
                const out = execSync(npm + " run build", {
                  cwd: path.join(this.root, pkg.location),
                  encoding: "utf8",
                  env: process.env,
                  windowsHide: true,
                  shell: true,
                });
                results.push(createBuildResult({
                  package: name,
                  status: "PASS",
                  duration_ms: Date.now() - started,
                  output: String(out || "").trim(),
                }));
              } catch (err) {
                failed = true;
                failedPackage = name;
                results.push(createBuildResult({
                  package: name,
                  status: "FAIL",
                  duration_ms: Date.now() - started,
                  error: { message: err.message || String(err) },
                }));
              }
            }

            const successful = results.filter((r) => r.status === "PASS").length;
            const failedCount = results.filter((r) => r.status === "FAIL").length;
            return {
              status: failedCount ? "failed" : "completed",
              build_order: buildOrder,
              results,
              successful_builds: successful,
              failed_builds: failedCount,
              failed_package: failedPackage,
            };
          }
        }

        module.exports = { BuildOrchestrator, hasOwn, lastItem, sortDesc };
