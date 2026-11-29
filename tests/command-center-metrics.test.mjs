import test from "node:test";
import assert from "node:assert/strict";
import {
  exactCountOrUnavailable,
  hasUnavailableWorkloadMetrics,
  sumExactCounts,
} from "../lib/command-center/metrics.ts";

test("preserves exact counts when the query succeeds", () => {
  assert.equal(exactCountOrUnavailable({ count: 7, error: null }), 7);
});

test("marks failed exact-count queries as unavailable instead of zero", () => {
  assert.equal(exactCountOrUnavailable({ count: null, error: new Error("query failed") }), null);
});

test("sums exact counts only when every source count is available", () => {
  assert.equal(sumExactCounts(2, 3), 5);
  assert.equal(sumExactCounts(0, 0), 0);
  assert.equal(sumExactCounts(2, null), null);
});

test("accepts complete employee and department workload metrics", () => {
  assert.equal(
    hasUnavailableWorkloadMetrics(
      [{ assignedCount: 2, highPriorityCount: 1 }],
      [{
        departmentId: "operations",
        open: 3,
        blocked: 0,
        overdue: 1,
        unassigned: 0,
        completed: 4,
      }],
    ),
    false,
  );
});

test("detects unavailable employee workload metrics", () => {
  assert.equal(
    hasUnavailableWorkloadMetrics(
      [{ assignedCount: null, highPriorityCount: 0 }],
      [],
    ),
    true,
  );
});

test("detects unavailable department workload metrics", () => {
  assert.equal(
    hasUnavailableWorkloadMetrics(
      [],
      [{
        departmentId: "operations",
        open: 3,
        blocked: null,
        overdue: 1,
        unassigned: 0,
        completed: 4,
      }],
    ),
    true,
  );
});

test("treats empty metric collections as complete", () => {
  assert.equal(hasUnavailableWorkloadMetrics([], []), false);
});
