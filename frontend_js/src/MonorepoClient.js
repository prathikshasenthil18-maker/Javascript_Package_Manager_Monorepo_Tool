const API = "/api/v1";

async function getJson(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error("http_" + res.status);
  return res.json();
}

async function postJson(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (!res.ok) throw new Error("http_" + res.status);
  return res.json();
}

export const MonorepoClient = {
  health: () => getJson("/health"),
  version: () => getJson("/version"),
  packages: () => getJson("/packages"),
  dependencies: () => getJson("/dependencies"),
  graph: () => getJson("/graph"),
  status: () => getJson("/status"),
  stats: () => getJson("/stats"),
  install: () => postJson("/install", {}),
  build: (body) => postJson("/build", body || {}),
  test: () => postJson("/test", {}),
};
