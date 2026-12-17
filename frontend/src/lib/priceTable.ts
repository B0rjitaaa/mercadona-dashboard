import type { PriceRow } from "../api/types";

export type SortDir = "asc" | "desc";

export interface SortState<K extends string> {
  key: K | null;
  dir: SortDir;
}

export type AlertSortKey = "name" | "last_paid" | "catalog_price" | "diff_pct" | "impact_12m";
export type RecentSortKey = "name" | "catalog_previous" | "catalog_price" | "catalog_change_pct" | "catalog_changed_at";

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function matchesPriceSearch(row: PriceRow, query: string): boolean {
  const normalized = normalizeSearch(query);
  if (!normalized) return true;
  const haystack = normalizeSearch(
    [row.name, row.packaging, row.section ?? "", row.description ?? ""].join(" "),
  );
  return normalized.split(/\s+/).every((token) => haystack.includes(token));
}

export function toggleSort<K extends string>(
  current: SortState<K>,
  key: K,
  defaultDir: SortDir = "desc",
): SortState<K> {
  if (current.key === key) {
    return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  }
  return { key, dir: defaultDir };
}

function compareNumber(a: string | number | null | undefined, b: string | number | null | undefined): number {
  const na = a == null ? Number.NEGATIVE_INFINITY : Number(a);
  const nb = b == null ? Number.NEGATIVE_INFINITY : Number(b);
  return na - nb;
}

function compareText(a: string | null | undefined, b: string | null | undefined): number {
  return (a ?? "").localeCompare(b ?? "", undefined, { sensitivity: "base" });
}

export function sortAlertRows(rows: PriceRow[], sort: SortState<AlertSortKey>): PriceRow[] {
  if (!sort.key) return rows;
  const { key, dir } = sort;
  const factor = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "name":
        cmp = compareText(a.name, b.name);
        break;
      case "last_paid":
        cmp = compareNumber(a.last_paid, b.last_paid);
        break;
      case "catalog_price":
        cmp = compareNumber(a.catalog_price, b.catalog_price);
        break;
      case "diff_pct":
        cmp = compareNumber(a.diff_pct, b.diff_pct);
        break;
      case "impact_12m":
        cmp = compareNumber(a.impact_12m, b.impact_12m);
        break;
    }
    return cmp !== 0 ? cmp * factor : compareText(a.name, b.name);
  });
}

export function sortRecentRows(rows: PriceRow[], sort: SortState<RecentSortKey>): PriceRow[] {
  if (!sort.key) return rows;
  const { key, dir } = sort;
  const factor = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "name":
        cmp = compareText(a.name, b.name);
        break;
      case "catalog_previous":
        cmp = compareNumber(a.catalog_previous, b.catalog_previous);
        break;
      case "catalog_price":
        cmp = compareNumber(a.catalog_price, b.catalog_price);
        break;
      case "catalog_change_pct":
        cmp = compareNumber(a.catalog_change_pct, b.catalog_change_pct);
        break;
      case "catalog_changed_at":
        cmp = (a.catalog_changed_at ?? "").localeCompare(b.catalog_changed_at ?? "");
        break;
    }
    return cmp !== 0 ? cmp * factor : compareText(a.name, b.name);
  });
}
