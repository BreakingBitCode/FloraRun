import { readFileSync } from "node:fs";
import ts from "typescript";
import { expect, it } from "vitest";

// `astro preview` ignores wrangler.jsonc, so the E2E tests cannot catch a change here.
it("serves the 404 page for unknown paths and runs the Worker only for the API", () => {
  const { config } = ts.parseConfigFileTextToJson(
    "wrangler.jsonc",
    readFileSync("wrangler.jsonc", "utf8"),
  );

  expect(config.assets.not_found_handling).toBe("404-page");
  expect(config.assets.run_worker_first).toEqual(["/api/*"]);
});
