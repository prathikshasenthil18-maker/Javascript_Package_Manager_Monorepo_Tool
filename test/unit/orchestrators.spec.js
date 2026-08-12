const path = require("path");
const { expect } = require("chai");
const { WorkspaceManager } = require("../../backend_js/src/WorkspaceManager");

describe("WorkspaceManager install/build/test", function () {
  this.timeout(120000);
  const root = path.resolve(__dirname, "../..");

  it("installs, builds in order, and runs package tests", () => {
    const wm = new WorkspaceManager(root);
    const install = wm.install();
    expect(install.status).to.equal("completed");
    const build = wm.build({});
    expect(build.status).to.equal("completed");
    expect(build.successful_builds).to.equal(3);
    expect(build.build_order[0]).to.equal("@monorepo/utils");
    const test = wm.test();
    expect(test.status).to.equal("completed");
    expect(test.passed).to.equal(3);
    const stats = wm.stats();
    expect(stats.packages).to.equal(3);
    expect(stats.internal_dependencies).to.equal(2);
    expect(stats.successful_builds).to.equal(3);
    expect(stats.successful_tests).to.equal(3);
  });
});
