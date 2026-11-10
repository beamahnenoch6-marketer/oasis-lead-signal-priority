import { test, expect } from "vitest";
import { publicMediaUrl } from "./media-origin";
test("legacy rewrite", () => {
  expect(publicMediaUrl("https://knlmall.knltechnologies.com/api/public/store-image/a/b.mp4", "PLACEHOLDER")).toBe("https://oasis-lead-signal-priority.lovable.app/api/public/store-image/a/b.mp4");
  expect(publicMediaUrl("/api/public/x.jpg")).toBe("https://oasis-lead-signal-priority.lovable.app/api/public/x.jpg");
});
