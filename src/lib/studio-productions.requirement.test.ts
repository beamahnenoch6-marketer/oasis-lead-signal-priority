import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { productionById, productionContext } from "./studio-productions";

describe("Users choose the type of Studio production", () => {
  it("A music video uses the supplied lyrics as the sung lines", () => {
    const ctx = productionContext("music_video", { lyrics: "Hold me close tonight" });
    assert.ok(ctx.includes("music video"));
    assert.ok(ctx.includes("Hold me close tonight"));
    assert.equal(productionById("music_video").voice, "sings");
  });
  it("Lyrics are ignored for a non-music production", () => {
    assert.ok(!productionContext("commercial", { lyrics: "la la" }).includes("la la"));
  });
  it("An unknown type falls back to a short film", () => {
    assert.equal(productionById("nope").id, "film");
  });
});
