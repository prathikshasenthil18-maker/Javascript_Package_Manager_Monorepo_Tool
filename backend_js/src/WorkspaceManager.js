        const path = require("path");
        const fs = require("fs");
        const { PackageDiscovery } = require("./PackageDiscovery");
        const { DependencyResolver } = require("./DependencyResolver");
        const { DependencyGraph } = require("./DependencyGraph");
        const { PackageInstaller } = require("./PackageInstaller");
        const { BuildOrchestrator } = require("./BuildOrchestrator");
        const { TestOrchestrator } = require("./TestOrchestrator");
        const { createWorkspaceInfo } = require("../../shared/src/WorkspaceInfo");
        // backend WorkspaceManager — Node 24 / ES2024+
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


        class WorkspaceManager {
          constructor(root) {
            this.root = root;
            this.lastBuild = null;
            this.lastTest = null;
            this.lastInstall = null;
            this.lastGraph = null;
            this.status = { state: "idle" };
          }

          snapshot() {
            const discovery = new PackageDiscovery(this.root).discover();
            const resolved = new DependencyResolver().resolve(discovery.packages);
            const graph = new DependencyGraph().build(discovery.packages, resolved.edges);
            this.lastGraph = graph;
            return { discovery, resolved, graph };
          }

          info() {
            const { discovery } = this.snapshot();
            return createWorkspaceInfo({
              name: "javascript-package-manager-monorepo-tool",
              root: this.root,
              packages: discovery.packages,
            });
          }

          install() {
            this.status = { state: "installing" };
            const snap = this.snapshot();
            const installer = new PackageInstaller(this.root);
            const result = installer.install();
            this.lastInstall = { ...result, packages: snap.discovery.count };
            this.status = { state: "idle" };
            return this.lastInstall;
          }

          build(options) {
            this.status = { state: "building" };
            const snap = this.snapshot();
            // ensure workspace deps linked before package builds
            try {
              new PackageInstaller(this.root).install();
            } catch (err) {
              // continue; packages may already be linked
              void err;
            }
            const orch = new BuildOrchestrator(this.root);
            const result = orch.build(snap.discovery.packages, snap.graph.buildOrder, options);
            this.lastBuild = result;
            this.#writeReport("build-latest.json", result);
            this.status = { state: "idle" };
            return result;
          }

          test() {
            this.status = { state: "testing" };
            const snap = this.snapshot();
            try {
              new PackageInstaller(this.root).install();
            } catch (err) {
              void err;
            }
            const orch = new TestOrchestrator(this.root);
            const result = orch.run(snap.discovery.packages, snap.graph.buildOrder);
            this.lastTest = result;
            this.#writeReport("test-latest.json", result);
            this.status = { state: "idle" };
            return result;
          }

          stats() {
            const snap = this.snapshot();
            const buildable = snap.discovery.packages.filter((p) => p.scripts && p.scripts.build).length;
            const testable = snap.discovery.packages.filter((p) => p.scripts && p.scripts.test).length;
            return {
              packages: snap.discovery.count,
              internal_dependencies: snap.resolved.stats.internal,
              external_dependencies: snap.resolved.stats.external,
              missing_dependencies: snap.resolved.stats.missing,
              buildable_packages: buildable,
              testable_packages: testable,
              successful_builds: this.lastBuild ? this.lastBuild.successful_builds : 0,
              failed_builds: this.lastBuild ? this.lastBuild.failed_builds : 0,
              successful_tests: this.lastTest ? this.lastTest.passed : 0,
              failed_tests: this.lastTest ? this.lastTest.failed : 0,
              build_order: snap.graph.buildOrder,
            };
          }

          #writeReport(name, payload) {
            const dir = path.join(this.root, "reports");
            fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(path.join(dir, name), JSON.stringify(payload, null, 2));
          }
        }

        module.exports = { WorkspaceManager, hasOwn, lastItem, sortDesc };
