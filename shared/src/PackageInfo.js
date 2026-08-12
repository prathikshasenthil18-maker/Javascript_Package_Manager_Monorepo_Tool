        // shared PackageInfo — Node 18 / ES2022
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
