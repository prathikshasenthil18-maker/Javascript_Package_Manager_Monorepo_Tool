const path = require("path");
const { expect } = require("chai");
const { PackageDiscovery } = require("../../backend_js/src/PackageDiscovery");
const { DependencyResolver } = require("../../backend_js/src/DependencyResolver");
const { DependencyGraph } = require("../../backend_js/src/DependencyGraph");

describe("PackageDiscovery DependencyResolver DependencyGraph", () => {
  const root = path.resolve(__dirname, "../..");

  it("discovers three workspace packages without hard-coding names", () => {
    const found = new PackageDiscovery(root).discover();
    expect(found.count).to.equal(3);
    const names = found.packages.map((p) => p.name);
    expect(names).to.include.members(["@monorepo/utils", "@monorepo/core", "@monorepo/demo-app"]);
  });

  it("resolves internal deps and builds ordered graph", () => {
    const found = new PackageDiscovery(root).discover();
    const resolved = new DependencyResolver().resolve(found.packages);
    expect(resolved.stats.internal).to.equal(2);
    expect(resolved.stats.missing).to.equal(0);
    const graph = new DependencyGraph().build(found.packages, resolved.edges);
    expect(graph.buildOrder[0]).to.equal("@monorepo/utils");
    expect(graph.buildOrder.indexOf("@monorepo/utils")).to.be.below(
      graph.buildOrder.indexOf("@monorepo/core"),
    );
    expect(graph.buildOrder.indexOf("@monorepo/core")).to.be.below(
      graph.buildOrder.indexOf("@monorepo/demo-app"),
    );
  });

  it("detects circular dependencies", () => {
    const packages = [
      { name: "a", version: "1", location: "a", dependencies: { b: "1" }, scripts: {} },
      { name: "b", version: "1", location: "b", dependencies: { a: "1" }, scripts: {} },
    ];
    const edges = new DependencyResolver().resolve(packages).edges;
    expect(() => new DependencyGraph().build(packages, edges)).to.throw(/circular_dependency/);
  });
});
