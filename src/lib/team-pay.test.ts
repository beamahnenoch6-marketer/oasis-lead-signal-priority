import { test } from "node:test";
import assert from "node:assert/strict";
import { payFor, paidHours, payPeriod, summarise, toUsd } from "./team-pay";

test("a full 6-hour day pays 10 cedis", () => assert.equal(payFor(6), 10));
test("10 cedis is about $0.86", () => assert.equal(toUsd(10), 0.86));
test("caps a day at 6 paid hours", () => assert.equal(paidHours(9 * 3600), 6));
test("pays hourly for part days", () => assert.equal(payFor(3), 5));
test("caps per day, not per shift total", () => {
  assert.deepEqual(summarise([{ work_date: "2026-03-02", active_seconds: 4 * 3600 }, { work_date: "2026-03-02", active_seconds: 4 * 3600 }, { work_date: "2026-03-03", active_seconds: 3 * 3600 }]), { hours: 9, ghs: 15, days: 2 });
});
test("pay periods are two weeks long", () => {
  assert.deepEqual(payPeriod(new Date("2026-01-20T10:00:00Z")), { start: "2026-01-19", end: "2026-02-01", payday: "2026-02-02" });
});
test("admin-added hours increase pay without changing the tracked daily cap", () => {
  assert.deepEqual(summarise([{ work_date: "2026-11-10", active_seconds: 6 * 3600 }], [{ work_date: "2026-11-10", hours: 3 }]), { hours: 9, ghs: 15, days: 1 });
});
test("added paid hours count even without a tracked shift", () => {
  assert.deepEqual(summarise([], [{ work_date: "2026-11-10", hours: 3 }]), { hours: 3, ghs: 5, days: 1 });
});
