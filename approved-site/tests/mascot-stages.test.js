import { expect, test } from "vitest";
import {
  mascotAnchors,
  mascotPoses,
  mascotSegmentFor,
} from "../public/runtime/mascot-stages.js";

test("o mascote passa pelos sites, chega ao Growth e depois segue ao contato", () => {
  expect(mascotAnchors.slice(-3)).toEqual(["projects", "growth", "final"]);
  expect(mascotSegmentFor("projects")).toBe(5);
  expect(mascotSegmentFor("growth")).toBe(6);
  expect(mascotSegmentFor("final")).toBe(7);
});

test("cada destino da jornada tem uma pose válida, inclusive a chegada ao Growth", () => {
  for (const anchor of mascotAnchors) {
    expect(mascotPoses[anchor]).toMatchObject({ base: "idle" });
    for (const key of ["yaw", "pitch", "follow", "bob"])
      expect(Number.isFinite(mascotPoses[anchor][key])).toBe(true);
  }
  expect(mascotPoses.growth?.arrive).toBe("look-right");
  expect(mascotPoses.final.arrive).toBe("success");
});
