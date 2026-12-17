import { describe, expect, it } from "vitest";
import type { PriceRow } from "../api/types";
import { matchesPriceSearch, sortAlertRows, sortRecentRows, toggleSort } from "./priceTable";

function makeRow(overrides: Partial<PriceRow>): PriceRow {
  return {
    key: "p-1",
    product_id: 1,
    name: "Leche entera",
    packaging: "Brick 1 L",
    thumbnail: "",
    section: "Lácteos",
    description: "LECHE ENTERA",
    unit: "unit",
    variable_weight: false,
    catalog_per_kg: false,
    purchases: 5,
    quantity_12m: "10",
    spent_12m: "10.00",
    last_paid: "1.00",
    last_paid_at: "2026-11-01",
    catalog_price: "1.10",
    diff: "0.10",
    diff_pct: "10.0",
    impact_12m: "1.00",
    is_active: true,
    catalog_previous: "1.00",
    catalog_changed_at: "2026-11-05",
    catalog_change_pct: "10.0",
    ...overrides,
  };
}

describe("matchesPriceSearch", () => {
  const row = makeRow({
    name: "Atún claro en aceite de oliva",
    packaging: "Pack 6",
    section: "Conservas",
    description: "ATUN CLARO OLIVA",
  });

  it("matches empty query", () => {
    expect(matchesPriceSearch(row, "")).toBe(true);
    expect(matchesPriceSearch(row, "   ")).toBe(true);
  });

  it("matches accent-insensitively and case-insensitively", () => {
    expect(matchesPriceSearch(row, "atun")).toBe(true);
    expect(matchesPriceSearch(row, "ATÚN OLIVA")).toBe(true);
  });

  it("matches across name, packaging and section", () => {
    expect(matchesPriceSearch(row, "conservas pack")).toBe(true);
    expect(matchesPriceSearch(row, "atun leche")).toBe(false);
  });
});

describe("toggleSort", () => {
  it("uses defaultDir on new key and flips on same key", () => {
    const s1 = toggleSort({ key: null, dir: "desc" }, "name", "asc");
    expect(s1).toEqual({ key: "name", dir: "asc" });
    const s2 = toggleSort(s1, "name", "asc");
    expect(s2).toEqual({ key: "name", dir: "desc" });
    const s3 = toggleSort(s2, "last_paid", "desc");
    expect(s3).toEqual({ key: "last_paid", dir: "desc" });
  });
});

describe("sortAlertRows", () => {
  const rows = [
    makeRow({ key: "a", name: "Yogur natural", last_paid: "2.00", catalog_price: "2.20", diff_pct: "10.0", impact_12m: "4.00" }),
    makeRow({ key: "b", name: "Aceite de oliva", last_paid: "8.00", catalog_price: "7.20", diff_pct: "-10.0", impact_12m: "-8.00" }),
    makeRow({ key: "c", name: "Pan de molde", last_paid: "1.20", catalog_price: "1.50", diff_pct: "25.0", impact_12m: "12.00" }),
  ];

  it("sorts by name ascending and descending", () => {
    expect(sortAlertRows(rows, { key: "name", dir: "asc" }).map((r) => r.key)).toEqual(["b", "c", "a"]);
    expect(sortAlertRows(rows, { key: "name", dir: "desc" }).map((r) => r.key)).toEqual(["a", "c", "b"]);
  });

  it("sorts by numeric columns", () => {
    expect(sortAlertRows(rows, { key: "last_paid", dir: "desc" }).map((r) => r.key)).toEqual(["b", "a", "c"]);
    expect(sortAlertRows(rows, { key: "catalog_price", dir: "asc" }).map((r) => r.key)).toEqual(["c", "a", "b"]);
    expect(sortAlertRows(rows, { key: "diff_pct", dir: "desc" }).map((r) => r.key)).toEqual(["c", "a", "b"]);
    expect(sortAlertRows(rows, { key: "impact_12m", dir: "asc" }).map((r) => r.key)).toEqual(["b", "a", "c"]);
  });
});

describe("sortRecentRows", () => {
  const rows = [
    makeRow({ key: "a", name: "Café", catalog_previous: "3.00", catalog_price: "3.30", catalog_change_pct: "10.0", catalog_changed_at: "2026-11-02" }),
    makeRow({ key: "b", name: "Arroz", catalog_previous: "1.50", catalog_price: "1.35", catalog_change_pct: "-10.0", catalog_changed_at: "2026-11-10" }),
    makeRow({ key: "c", name: "Leche", catalog_previous: "0.90", catalog_price: "1.08", catalog_change_pct: "20.0", catalog_changed_at: "2026-11-05" }),
  ];

  it("sorts by date and price change", () => {
    expect(sortRecentRows(rows, { key: "catalog_changed_at", dir: "desc" }).map((r) => r.key)).toEqual(["b", "c", "a"]);
    expect(sortRecentRows(rows, { key: "catalog_changed_at", dir: "asc" }).map((r) => r.key)).toEqual(["a", "c", "b"]);
    expect(sortRecentRows(rows, { key: "catalog_previous", dir: "desc" }).map((r) => r.key)).toEqual(["a", "b", "c"]);
    expect(sortRecentRows(rows, { key: "catalog_change_pct", dir: "desc" }).map((r) => r.key)).toEqual(["c", "a", "b"]);
  });
});
