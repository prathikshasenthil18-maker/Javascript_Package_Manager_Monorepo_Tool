        const { createDependencyInfo } = require("../../shared/src/DependencyInfo");
        // backend DependencyResolver — Node 24 / ES2024+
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


        class DependencyResolver {
          resolve(packages) {
            const byName = new Map((packages || []).map((p) => [p.name, p]));
            const edges = [];
            let internal = 0;
            let external = 0;
            let missing = 0;
            let invalid = 0;

            for (const pkg of packages || []) {
              const deps = pkg.dependencies || {};
              for (const [depName, version] of Object.entries(deps)) {
                if (byName.has(depName)) {
                  edges.push(createDependencyInfo({ from: pkg.name, to: depName, version, kind: "workspace" }));
                  internal += 1;
                } else if (String(depName).startsWith("@monorepo/")) {
                  edges.push(createDependencyInfo({ from: pkg.name, to: depName, version, kind: "missing" }));
                  missing += 1;
                } else if (!depName || version == null) {
                  edges.push(createDependencyInfo({ from: pkg.name, to: depName, version, kind: "invalid" }));
                  invalid += 1;
                } else {
                  edges.push(createDependencyInfo({ from: pkg.name, to: depName, version, kind: "external" }));
                  external += 1;
                }
              }
            }

            return {
              edges,
              stats: { internal, external, missing, invalid, total: edges.length },
            };
          }
        }

        module.exports = { DependencyResolver, hasOwn, lastItem, sortDesc };
