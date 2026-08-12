function createWorkspaceInfo(input) {
  return {
    name: String(input?.name || "workspace"),
    root: String(input?.root || "."),
    packages: Array.isArray(input?.packages) ? input.packages : [],
    branch: "JS_FE22_BE18",
    frontendNode: "22",
    backendNode: "18",
  };
}
module.exports = { createWorkspaceInfo };
