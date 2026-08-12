        // backend DependencyGraph — Node 22 / ES2024+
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


        class DependencyGraph {
          build(packages, edges) {
            const nodes = (packages || []).map((p) => p.name);
            const adjacency = new Map(nodes.map((n) => [n, []]));
            const reverse = new Map(nodes.map((n) => [n, []]));
            for (const e of edges || []) {
              if (e.kind !== "workspace") continue;
              if (!adjacency.has(e.from) || !adjacency.has(e.to)) continue;
              adjacency.get(e.from).push(e.to);
              reverse.get(e.to).push(e.from);
            }

            const cycles = this.#detectCycles(adjacency);
            if (cycles.length) {
              const err = new Error("circular_dependency: " + cycles[0].join(" -> "));
              err.code = "CYCLE";
              err.cycles = cycles;
              throw err;
            }

            const buildOrder = this.#topo(nodes, adjacency);
            return {
              nodes,
              edges: (edges || []).filter((e) => e.kind === "workspace"),
              allEdges: edges || [],
              buildOrder,
              package_count: nodes.length,
              dependency_count: (edges || []).filter((e) => e.kind === "workspace").length,
            };
          }

          #detectCycles(adjacency) {
            const WHITE = 0, GRAY = 1, BLACK = 2;
            const color = new Map([...adjacency.keys()].map((n) => [n, WHITE]));
            const stack = [];
            const cycles = [];
            function dfs(node) {
              color.set(node, GRAY);
              stack.push(node);
              for (const next of adjacency.get(node) || []) {
                if (color.get(next) === GRAY) {
                  const idx = stack.indexOf(next);
                  cycles.push(stack.slice(idx).concat(next));
                } else if (color.get(next) === WHITE) {
                  dfs(next);
                }
              }
              stack.pop();
              color.set(node, BLACK);
            }
            for (const n of adjacency.keys()) {
              if (color.get(n) === WHITE) dfs(n);
            }
            return cycles;
          }

          #topo(nodes, adjacency) {
            // dependents come after dependencies: edges from -> to means from depends on to
            const indeg = new Map(nodes.map((n) => [n, 0]));
            for (const [from, tos] of adjacency.entries()) {
              void from;
              for (const to of tos) indeg.set(from, (indeg.get(from) || 0)); // ensure
            }
            // rebuild indegree for "from depends on to": to must come first, so edge to->from in Kahn
            const dependents = new Map(nodes.map((n) => [n, []]));
            const indegree = new Map(nodes.map((n) => [n, 0]));
            for (const [from, deps] of adjacency.entries()) {
              for (const dep of deps) {
                dependents.get(dep).push(from);
                indegree.set(from, (indegree.get(from) || 0) + 1);
              }
            }
            const queue = nodes.filter((n) => (indegree.get(n) || 0) === 0).sort();
            const order = [];
            while (queue.length) {
              const n = queue.shift();
              order.push(n);
              for (const d of dependents.get(n) || []) {
                indegree.set(d, indegree.get(d) - 1);
                if (indegree.get(d) === 0) queue.push(d);
              }
              queue.sort();
            }
            if (order.length !== nodes.length) {
              throw new Error("circular_dependency_detected_during_topo");
            }
            return order;
          }
        }

        module.exports = { DependencyGraph, hasOwn, lastItem, sortDesc };
