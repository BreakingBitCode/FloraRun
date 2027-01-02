import { expect, it } from "vitest";
import { orPending } from "./legal";

it("marks the data that is still missing", () => {
  expect(orPending("")).toBe("[pendiente]");
  expect(orPending("G00000000")).toBe("G00000000");
});
