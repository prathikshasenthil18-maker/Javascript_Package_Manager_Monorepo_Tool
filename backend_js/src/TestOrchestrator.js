        const { execSync } = require("child_process");
        const path = require("path");
        // backend TestOrchestrator — Node 24 / ES2024+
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


        class TestOrchestrator {
          constructor(root) {
            this.root = root;
          }

          run(packages, buildOrder) {
            const byName = new Map((packages || []).map((p) => [p.name, p]));
            const order = buildOrder || packages.map((p) => p.name);
            const results = [];
            let passed = 0;
            let failed = 0;
            let skipped = 0;

            for (const name of order) {
              const pkg = byName.get(name);
              if (!pkg) continue;
              if (!pkg.scripts || !pkg.scripts.test) {
                skipped += 1;
                results.push({ package: name, status: "SKIP", message: "no_test_script" });
                continue;
              }
              const started = Date.now();
              try {
                const npm = process.platform === "win32" ? "npm.cmd" : "npm";
                const out = execSync(npm + " run test", {
                  cwd: path.join(this.root, pkg.location),
                  encoding: "utf8",
                  env: process.env,
                  windowsHide: true,
                  shell: true,
                });
                passed += 1;
                results.push({
                  package: name,
                  status: "PASS",
                  duration_ms: Date.now() - started,
                  output: String(out || "").trim(),
                });
              } catch (err) {
                failed += 1;
                results.push({
                  package: name,
                  status: "FAIL",
                  duration_ms: Date.now() - started,
                  error: { message: err.message || String(err) },
                });
              }
            }

            return {
              status: failed ? "failed" : "completed",
              results,
              passed,
              failed,
              skipped,
              total: results.length,
            };
          }
        }

        module.exports = { TestOrchestrator, hasOwn, lastItem, sortDesc };
