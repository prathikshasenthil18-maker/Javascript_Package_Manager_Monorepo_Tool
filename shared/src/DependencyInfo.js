function createDependencyInfo(input) {
  return {
    from: String(input?.from || ""),
    to: String(input?.to || ""),
    version: String(input?.version || ""),
    kind: String(input?.kind || "external"), // workspace | external | missing | invalid
  };
}
module.exports = { createDependencyInfo };
