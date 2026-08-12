const http = require("http");
const path = require("path");
const { expect } = require("chai");
const { createApp } = require("../../backend_js/src/server");
const { request } = require("../helpers/http");

describe("Monorepo API integration", function () {
  this.timeout(120000);
  let server;
  const root = path.resolve(__dirname, "../..");
  before((done) => {
    const app = createApp(root);
    server = http.createServer(app.handler).listen(0, "127.0.0.1", done);
  });
  after((done) => server.close(done));

  it("health + version", async () => {
    const health = await request(server, "GET", "/api/v1/health");
    expect(health.body.status).to.equal("healthy");
    expect(health.body.packages).to.equal(3);
    const version = await request(server, "GET", "/api/v1/version");
    expect(version.body.application).to.equal("JavaScript Package Manager / Monorepo Tool");
    expect(version.body.workspace).to.equal("ready");
    expect(version.body.frontend_node).to.not.equal(version.body.backend_node);
  });

  it("packages, dependencies, graph, install, build, test, stats", async () => {
    const packages = await request(server, "GET", "/api/v1/packages");
    expect(packages.body.count).to.equal(3);
    const deps = await request(server, "GET", "/api/v1/dependencies");
    expect(deps.body.stats.internal).to.equal(2);
    const graph = await request(server, "GET", "/api/v1/graph");
    expect(graph.body.buildOrder).to.deep.equal([
      "@monorepo/utils",
      "@monorepo/core",
      "@monorepo/demo-app",
    ]);
    const install = await request(server, "POST", "/api/v1/install", {});
    expect(install.body.status).to.equal("completed");
    const build = await request(server, "POST", "/api/v1/build", {});
    expect(build.body.status).to.equal("completed");
    expect(build.body.successful_builds).to.equal(3);
    const test = await request(server, "POST", "/api/v1/test", {});
    expect(test.body.status).to.equal("completed");
    expect(test.body.passed).to.equal(3);
    const stats = await request(server, "GET", "/api/v1/stats");
    expect(stats.body.packages).to.equal(3);
    expect(stats.body.successful_builds).to.equal(3);
    expect(stats.body.successful_tests).to.equal(3);
  });
});
