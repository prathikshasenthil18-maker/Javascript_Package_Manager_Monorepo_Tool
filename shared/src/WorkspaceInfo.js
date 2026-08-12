function createWorkspaceInfo(input) {
  return {
    name: String(input?.name || "workspace"),
    root: String(input?.root || "."),
    packages: Array.isArray(input?.packages) ? input.packages : [],
    branch: "JS_FE24_BE22",
    frontendNode: "24",
    backendNode: "22",
  };
}
module.exports = { createWorkspaceInfo };
