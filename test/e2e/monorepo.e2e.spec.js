const http = require("http");
const path = require("path");
const fs = require("fs");
const { expect } = require("chai");
const { createApp } = require("../../backend_js/src/server");
const { request } = require("../helpers/http");

describe("Monorepo E2E validation", function () {
  this.timeout(120000);
  let server;
  const root = path.resolve(__dirname, "../..");
  before((done) => {
    const app = createApp(root);
    server = http.createServer(app.handler).listen(0, "127.0.0.1", done);
  });
  after((done) => server.close(done));

  it("workspace -> discovery -> resolve -> graph -> install -> build -> test -> stats", async () => {
    const packages = await request(server, "GET", "/api/v1/packages");
    expect(packages.body.count).to.equal(3);

    const deps = await request(server, "GET", "/api/v1/dependencies");
    expect(deps.body.stats.internal).to.be.greaterThan(0);

    const graph = await request(server, "GET", "/api/v1/graph");
    expect(graph.body.buildOrder.length).to.equal(3);
    expect(graph.body.buildOrder[0]).to.equal("@monorepo/utils");

    const install = await request(server, "POST", "/api/v1/install", {});
    expect(install.body.status).to.equal("completed");

    const build = await request(server, "POST", "/api/v1/build", {});
    expect(build.body.status).to.equal("completed");
    expect(build.body.successful_builds).to.equal(3);
    expect(fs.existsSync(path.join(root, "packages/utils/dist/index.js"))).to.equal(true);
    expect(fs.existsSync(path.join(root, "packages/core/dist/index.js"))).to.equal(true);
    expect(fs.existsSync(path.join(root, "packages/demo-app/dist/index.js"))).to.equal(true);

    const test = await request(server, "POST", "/api/v1/test", {});
    expect(test.body.passed).to.equal(3);

    const stats = await request(server, "GET", "/api/v1/stats");
    expect(stats.body.packages).to.equal(3);
    expect(stats.body.internal_dependencies).to.equal(2);

    const version = await request(server, "GET", "/api/v1/version");
    expect(version.body.branch).to.match(/^JS_FE\d+_BE\d+$/);
    expect(version.body.frontend_node).to.not.equal(version.body.backend_node);
  });
});
