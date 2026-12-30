// @vitest-environment node
import { describe, expect, test } from "vitest";
import {
  formatDateList,
  formatDateRange,
  formatLongDate,
  formatShortDateRange,
  joinWithAnd,
} from "./format";

describe("formatDateRange", () => {
  test("within one month", () => {
    expect(formatDateRange("2027-03-20", "2027-03-28")).toBe(
      "Del sábado 20 al domingo 28 de marzo de 2027.",
    );
  });

  test("across two months", () => {
    expect(formatDateRange("2027-07-31", "2027-08-03")).toBe(
      "Del sábado 31 de julio al martes 3 de agosto de 2027.",
    );
  });

  test("across two years", () => {
    expect(formatDateRange("2027-12-31", "2028-01-02")).toBe(
      "Del viernes 31 de diciembre de 2027 al domingo 2 de enero de 2028.",
    );
  });

  test("a single day", () => {
    expect(formatDateRange("2027-09-15", "2027-09-15")).toBe(
      "El miércoles 15 de setiembre de 2027.",
    );
  });

  test("rejects a range that ends before it starts", () => {
    expect(() => formatDateRange("2027-03-28", "2027-03-20")).toThrow(
      RangeError,
    );
  });
});

describe("formatShortDateRange", () => {
  test.each([
    ["2027-03-20", "2027-03-28", "Del 20 al 28 de marzo de 2027."],
    ["2027-07-31", "2027-08-03", "Del 31 de julio al 3 de agosto de 2027."],
    [
      "2027-12-31",
      "2028-01-02",
      "Del 31 de diciembre de 2027 al 2 de enero de 2028.",
    ],
    ["2027-09-15", "2027-09-15", "El 15 de setiembre de 2027."],
  ])("%s → %s", (start, end, expected) => {
    expect(formatShortDateRange(start, end)).toBe(expected);
  });

  test("rejects a range that ends before it starts", () => {
    expect(() => formatShortDateRange("2027-03-28", "2027-03-20")).toThrow(
      RangeError,
    );
  });
});

describe("formatDateList", () => {
  test.each([
    [["2027-03-22", "2027-03-23", "2027-03-24"], "22, 23 y 24 de marzo"],
    [["2027-08-30"], "30 de agosto"],
    [
      ["2027-03-29", "2027-03-30", "2027-03-31", "2027-04-01"],
      "29, 30 y 31 de marzo y 1 de abril",
    ],
    [["2027-07-30", "2027-08-03"], "30 de julio y 3 de agosto"],
    [
      ["2027-03-31", "2027-04-01", "2027-05-03"],
      "31 de marzo, 1 de abril y 3 de mayo",
    ],
    [
      ["2027-12-31", "2028-01-03"],
      "31 de diciembre de 2027 y 3 de enero de 2028",
    ],
    [["2027-03-24", "2027-03-22", "2027-03-22"], "22 y 24 de marzo"],
    [[], ""],
  ])("%j → %s", (dates, expected) => {
    expect(formatDateList(dates)).toBe(expected);
  });
});

test("formatLongDate", () => {
  expect(formatLongDate("2027-04-11")).toBe("domingo 11 de abril de 2027");
});

test("joinWithAnd", () => {
  expect(joinWithAnd([])).toBe("");
  expect(joinWithAnd(["a"])).toBe("a");
  expect(joinWithAnd(["a", "b"])).toBe("a y b");
  expect(joinWithAnd(["a", "b", "c"])).toBe("a, b y c");
});
