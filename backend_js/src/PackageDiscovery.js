        const fs = require("fs");
        const path = require("path");
        const { createPackageInfo } = require("../../shared/src/PackageInfo");
        // backend PackageDiscovery — Node 24 / ES2024+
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


        class PackageDiscovery {
          constructor(root) {
            this.root = root;
          }

          #workspaceGlobs() {
            const rootPkg = path.join(this.root, "package.json");
            const cfgFile = path.join(this.root, "config", "workspace.config.json");
            let globs = ["packages/*"];
            if (fs.existsSync(rootPkg)) {
              const pkg = JSON.parse(fs.readFileSync(rootPkg, "utf8"));
              if (Array.isArray(pkg.workspaces) && pkg.workspaces.length) globs = pkg.workspaces;
            }
            if (fs.existsSync(cfgFile)) {
              const cfg = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
              if (Array.isArray(cfg.packages) && cfg.packages.length) globs = cfg.packages;
            }
            return globs;
          }

          #expandGlob(glob) {
            // support only trailing /* patterns for minimal monorepo
            if (glob.endsWith("/*")) {
              const dir = path.join(this.root, glob.slice(0, -2));
              if (!fs.existsSync(dir)) return [];
              return fs
                .readdirSync(dir, { withFileTypes: true })
                .filter((d) => d.isDirectory())
                .map((d) => path.join(dir, d.name));
            }
            const full = path.join(this.root, glob);
            return fs.existsSync(full) ? [full] : [];
          }

          discover() {
            const locations = [];
            for (const glob of this.#workspaceGlobs()) {
              for (const loc of this.#expandGlob(glob)) locations.push(loc);
            }
            const packages = [];
            for (const loc of locations) {
              const pkgFile = path.join(loc, "package.json");
              if (!fs.existsSync(pkgFile)) continue;
              const raw = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
              if (!raw.name || !raw.version) continue;
              packages.push(
                createPackageInfo({
                  name: raw.name,
                  version: raw.version,
                  location: path.relative(this.root, loc).replace(/\\/g, "/"),
                  dependencies: raw.dependencies || {},
                  scripts: raw.scripts || {},
                  private: Boolean(raw.private),
                }),
              );
            }
            packages.sort((a, b) => a.name.localeCompare(b.name));
            return { count: packages.length, packages };
          }
        }

        module.exports = { PackageDiscovery, hasOwn, lastItem, sortDesc };
