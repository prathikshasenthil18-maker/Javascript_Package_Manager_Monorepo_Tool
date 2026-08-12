function createBuildResult(input) {
  return {
    package: String(input?.package || ""),
    status: String(input?.status || "FAIL"),
    duration_ms: Number(input?.duration_ms || 0),
    error: input?.error || null,
    output: input?.output || null,
  };
}
module.exports = { createBuildResult };
