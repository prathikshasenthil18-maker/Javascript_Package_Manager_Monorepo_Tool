        import { MonorepoClient } from "./MonorepoClient.js";
        import { FRONTEND_NODE, BRANCH, APPLICATION } from "./version.js";

        // frontend MonorepoDashboard — Node 24 / ES2024+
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


        export function mountDashboard(root) {
          root.innerHTML =
            "<h1>" + APPLICATION + "</h1>" +
            '<p class="sub">Scenario 2 — Split FE/BE · Branch ' + BRANCH + " · FE Node " + FRONTEND_NODE + "</p>" +
            '<div class="grid">' +
            '<div class="card" id="versionCard">Loading…</div>' +
            '<div class="card" id="healthCard">Loading…</div>' +
            '<div class="card" id="statsCard">No build yet</div>' +
            "</div>" +
            '<div class="card" style="margin-top:1rem">' +
            '<button id="btnInstall">Install</button>' +
            '<button id="btnBuild">Build workspace</button>' +
            '<button id="btnTest" class="secondary">Run package tests</button>' +
            '<button id="btnRefresh" class="secondary">Refresh</button>' +
            '<div id="packages"></div><div id="graph"></div><div id="output"></div></div>';

          const versionCard = root.querySelector("#versionCard");
          const healthCard = root.querySelector("#healthCard");
          const statsCard = root.querySelector("#statsCard");
          const packagesEl = root.querySelector("#packages");
          const graphEl = root.querySelector("#graph");
          const outputEl = root.querySelector("#output");

          async function refresh() {
            const [version, health, packages, graph, stats] = await Promise.all([
              MonorepoClient.version(),
              MonorepoClient.health(),
              MonorepoClient.packages(),
              MonorepoClient.graph(),
              MonorepoClient.stats(),
            ]);
            versionCard.innerHTML =
              "<strong>Versions</strong><br/>FE: " + FRONTEND_NODE + "<br/>BE: " +
              version.backend_node + "<br/>Branch: " + version.branch + "<br/>Workspace: " + version.workspace;
            healthCard.innerHTML =
              "<strong>Health</strong><br/>" + health.status + " · packages: " + health.packages;
            statsCard.innerHTML =
              "<strong>Stats</strong><br/>Packages " + stats.packages +
              " · Internal deps " + stats.internal_dependencies +
              " · Builds " + stats.successful_builds + "/" + (stats.successful_builds + stats.failed_builds);
            packagesEl.innerHTML =
              "<h3>Packages</h3><ul>" +
              (packages.packages || [])
                .map((p) => "<li>" + p.name + "@" + p.version + " <em>(" + p.location + ")</em></li>")
                .join("") +
              "</ul>";
            graphEl.innerHTML =
              "<h3>Build order</h3><pre>" +
              JSON.stringify(graph.buildOrder || [], null, 2) +
              "</pre><h3>Workspace edges</h3><pre>" +
              JSON.stringify(graph.edges || [], null, 2) +
              "</pre>";
            void hasOwn;
            void lastItem;
            void sortDesc;
          }

          root.querySelector("#btnInstall").addEventListener("click", async () => {
            outputEl.textContent = "Installing…";
            const r = await MonorepoClient.install();
            outputEl.innerHTML = "<pre>" + JSON.stringify(r, null, 2) + "</pre>";
            await refresh();
          });
          root.querySelector("#btnBuild").addEventListener("click", async () => {
            outputEl.textContent = "Building…";
            const r = await MonorepoClient.build({});
            outputEl.innerHTML = "<pre>" + JSON.stringify(r, null, 2) + "</pre>";
            await refresh();
          });
          root.querySelector("#btnTest").addEventListener("click", async () => {
            outputEl.textContent = "Testing…";
            const r = await MonorepoClient.test();
            outputEl.innerHTML = "<pre>" + JSON.stringify(r, null, 2) + "</pre>";
            await refresh();
          });
          root.querySelector("#btnRefresh").addEventListener("click", () => refresh());

          refresh().catch((err) => {
            versionCard.textContent = "Backend unavailable: " + err.message;
          });
        }
