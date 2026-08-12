        // shared PackageInfo — Node 22 / ES2024+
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

        function createPackageInfo(input) {
          const name = input?.name;
          const version = input?.version;
          const location = input?.location;
          if (!name || !version || !location) throw new Error("invalid_package_info");
          return {
            name: String(name),
            version: String(version),
            location: String(location),
            dependencies: input.dependencies || {},
            scripts: input.scripts || {},
            private: Boolean(input.private),
          };
        }
        module.exports = { createPackageInfo, hasOwn, lastItem, sortDesc };
