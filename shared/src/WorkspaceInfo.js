function createWorkspaceInfo(input) {
  return {
    name: String(input?.name || "workspace"),
    root: String(input?.root || "."),
    packages: Array.isArray(input?.packages) ? input.packages : [],
    branch: "JS_FE20_BE22",
    frontendNode: "20",
    backendNode: "22",
  };
}
module.exports = { createWorkspaceInfo };
