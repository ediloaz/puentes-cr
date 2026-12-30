import { expect, test } from "vitest";
import { isMostlyVisible } from "./reveal";

const VIEWPORT = 800;

test("a box below or above the viewport is hidden", () => {
  expect(isMostlyVisible({ top: 900, bottom: 1500 }, VIEWPORT)).toBe(false);
  expect(isMostlyVisible({ top: -700, bottom: -100 }, VIEWPORT)).toBe(false);
});

test("a box that only peeks at the bottom edge is hidden", () => {
  expect(isMostlyVisible({ top: 700, bottom: 1300 }, VIEWPORT)).toBe(false);
});

test("a box at least half on screen is visible", () => {
  expect(isMostlyVisible({ top: 100, bottom: 700 }, VIEWPORT)).toBe(true);
  expect(isMostlyVisible({ top: 500, bottom: 1100 }, VIEWPORT)).toBe(true);
});

test("a box taller than the viewport is visible when it fills half of it", () => {
  expect(isMostlyVisible({ top: -500, bottom: 1500 }, VIEWPORT)).toBe(true);
  expect(isMostlyVisible({ top: 500, bottom: 2500 }, VIEWPORT)).toBe(false);
});
