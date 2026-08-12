function createBuildRequest(payload) {
  const p = payload || {};
  return {
    packages: Array.isArray(p.packages) ? p.packages.map(String) : null,
    stopOnFailure: p.stopOnFailure !== false,
    at: new Date().toISOString(),
  };
}
module.exports = { createBuildRequest };
