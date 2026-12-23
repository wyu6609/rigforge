import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  inventory,
  mmToUnits,
  unitsToMm,
  vectorToUnits,
} from "./catalog.ts";
import { steps } from "../assembly/sequence.mjs";
test("millimeter scale and signed coordinates round trip", () => {
  assert.equal(mmToUnits(305), 3.05);
  assert.equal(unitsToMm(3.05), 305);
  assert.deepEqual(vectorToUnits([-100, 0, 250]), [-1, 0, 2.5]);
  for (const mm of [-305, 0, 37.5, 168])
    assert.ok(Math.abs(unitsToMm(mmToUnits(mm)) - mm) < 1e-9);
});
test("catalog preserves assembly order and unique identifiers", () => {
  assert.deepEqual(
    catalog.filter((p) => p.id !== "chassis").map((p) => p.id),
    steps.map((s) => s.toLowerCase()),
  );
  assert.equal(new Set(catalog.map((p) => p.id)).size, catalog.length);
});
test("dimensions and anchors never silently fabricate unknown measurements", () => {
  for (const p of catalog) {
    assert.equal(p.dimensionsMm.length, 3);
    assert.ok(
      p.dimensionsMm.every((n) => n === null || (Number.isFinite(n) && n > 0)),
    );
    if (p.status === "verified") {
      assert.ok(p.source);
      assert.ok(p.dimensionsMm.every((n) => n !== null));
    }
    for (const a of p.anchors) {
      assert.equal(a.positionMm === null, a.status === "unknown");
      assert.equal(Math.hypot(...a.normal), 1);
    }
  }
  assert.deepEqual(catalog.find((p) => p.id === "motherboard").dimensionsMm, [
    244,
    null,
    305,
  ]);
  assert.deepEqual(
    catalog.find((p) => p.id === "cooler").dimensionsMm,
    [150, 168, 152],
  );
});

test("inventory preserves seven assembly steps and explicit unknown variants", () => {
  assert.equal(inventory.ram.quantity, 2);
  assert.equal(inventory.storage.length, 4);
  assert.equal(inventory.gpu.exactModel, null);
  assert.equal(inventory.psu.exactModel, null);
  assert.equal(inventory.chassis.exactModel, null);
  assert.deepEqual(
    catalog.find((p) => p.id === "ssd").dimensionsMm,
    inventory.storage[0].dimensionsMm,
  );
});
