import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createPreview } from "../server.js";
test("the preview only serves its allowlisted assets", async (t) => {
  const server = createPreview().listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const request = (path, method = "GET") =>
    fetch("http://127.0.0.1:" + server.address().port + path, { method });
  for (const path of [
    "/",
    "/app.js",
    "/places.json",
    "/leaflet.js",
    "/leaflet.css",
    "/island.svg",
  ]) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.match(
      response.headers.get("content-security-policy"),
      /default-src 'self'/,
    );
  }
  assert.equal((await request("/server.js")).status, 404);
  assert.equal((await request("/places.json", "POST")).status, 405);
});
