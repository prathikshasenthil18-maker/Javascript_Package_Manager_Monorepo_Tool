        const core = require("@monorepo/core");
        // packages/demo-app — Node 18 / ES2022
function hasOwn(obj, key) {
  return Object.hasOwn(obj ?? {}, key);
}
function lastItem(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.at(-1) ?? null;
}
function sortDesc(values) {
  return [...(values ?? [])].sort((a, b) => b - a);
}

        function run() {
          return core.greet("Ada");
        }
        if (require.main === module) {
          console.log(run());
        }
        module.exports = { run, hasOwn, lastItem, sortDesc };
