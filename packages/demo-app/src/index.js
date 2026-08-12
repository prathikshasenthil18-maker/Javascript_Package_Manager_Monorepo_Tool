        const core = require("@monorepo/core");
        // packages/demo-app — Node 22 / ES2024+
function hasOwn(obj, key) {
  return Object.hasOwn(obj ?? {}, key);
}
function lastItem(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.at(-1) ?? null;
}
function sortDesc(values) {
  return (values ?? []).toSorted((a, b) => b - a);
}
function findLastActive(items) {
  return (items ?? []).findLast((item) => item?.active) ?? null;
}
function deferred() {
  return Promise.withResolvers();
}

        function run() {
          return core.greet("Ada");
        }
        if (require.main === module) {
          console.log(run());
        }
        module.exports = { run, hasOwn, lastItem, sortDesc };
