        const { getVersionInfo } = require("../../shared/src/VersionInfo");
        const { createBuildRequest } = require("../../shared/src/BuildRequest");
        const { WorkspaceManager } = require("./WorkspaceManager");
        // backend MonorepoApi — Node 24 / ES2024+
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


        class MonorepoApi {
          constructor(root) {
            this.workspace = new WorkspaceManager(root);
          }

          health() {
            const info = this.workspace.info();
            return {
              status: "healthy",
              monorepo: "available",
              packages: info.packages.length,
            };
          }

          version() {
            return getVersionInfo();
          }

          packages() {
            const snap = this.workspace.snapshot();
            return { count: snap.discovery.count, packages: snap.discovery.packages };
          }

          dependencies() {
            const snap = this.workspace.snapshot();
            return { stats: snap.resolved.stats, edges: snap.resolved.edges };
          }

          graph() {
            const snap = this.workspace.snapshot();
            return snap.graph;
          }

          install() {
            return this.workspace.install();
          }

          build(body) {
            const req = createBuildRequest(body || {});
            return this.workspace.build({ stopOnFailure: req.stopOnFailure });
          }

          test() {
            return this.workspace.test();
          }

          status() {
            return this.workspace.status;
          }

          stats() {
            return this.workspace.stats();
          }
        }

        module.exports = { MonorepoApi, hasOwn, lastItem, sortDesc };
