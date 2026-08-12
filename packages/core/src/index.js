        const utils = require("@monorepo/utils");
        // packages/core — Node 20 / ES2023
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

        function greet(name) {
          const n = String(name || "world");
          return "hello " + n + " (" + utils.add(2, 3) + ")";
        }
        function summarize(items) {
          return { count: (items || []).length, last: utils.pickLast(items) };
        }
        module.exports = { greet, summarize, hasOwn, lastItem, sortDesc };
